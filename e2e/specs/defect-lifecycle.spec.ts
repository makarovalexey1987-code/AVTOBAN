import { test, expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';
import { fillLoginForm } from '../utils/helpers';

test.describe('Defect lifecycle', () => {
  test('full flow: inspector creates defect, contractor accepts, contractor submits resolution, inspector confirms', async (
    { browser },
    testInfo
  ) => {
    test.skip(testInfo.project.name === 'admin');
    const BASE_URL = process.env.BASE_URL ?? 'http://localhost:3000';
    const CONTRACTOR_URL = process.env.CONTRACTOR_URL ?? 'http://localhost:3001';

    const inspectorContext = await browser.newContext();
    const contractorContext = await browser.newContext();

    const inspectorPage = await inspectorContext.newPage();
    const contractorPage = await contractorContext.newPage();

    try {
      await fillLoginForm(contractorPage, 'contractor@example.com', 'contractor123', CONTRACTOR_URL);
      await expect(contractorPage).toHaveURL(/\/(dashboard|defects)/, { timeout: 10000 });
      const meRes = await contractorPage.request.get(`${CONTRACTOR_URL}/api/v1/auth/me/`);
      if (!meRes.ok()) throw new Error(`Contractor me failed: ${meRes.status()}`);
      const meData = await meRes.json();
      const contractorId = meData?.contractorId ?? meData?.contractor_id;
      if (!contractorId) throw new Error(`Contractor has no contractorId: ${JSON.stringify(meData)}`);

      await fillLoginForm(inspectorPage, 'inspector@example.com', 'inspector123', BASE_URL);
      await expect(inspectorPage).toHaveURL(/\/(dashboard|defects|objects)/, { timeout: 10000 });

      const objectsRes = await inspectorPage.request.get(`${BASE_URL}/api/v1/objects/`);
      if (!objectsRes.ok()) throw new Error(`Objects API failed: ${objectsRes.status()}`);
      const objectsData = await objectsRes.json();
      const objects = objectsData?.results ?? objectsData?.items ?? (Array.isArray(objectsData) ? objectsData : []);
      const objectId = objects[0]?.id;
      if (!objectId) throw new Error(`No objects found: ${JSON.stringify(objectsData)}`);

      const categoriesRes = await inspectorPage.request.get(`${BASE_URL}/api/v1/defects/categories/`);
      const categories = await categoriesRes.json();
      const categoryId = (Array.isArray(categories) ? categories : categories?.results ?? [])[0]?.id;
      const criticalitiesRes = await inspectorPage.request.get(`${BASE_URL}/api/v1/defects/criticalities/`);
      const criticalities = await criticalitiesRes.json();
      const criticalityId = (Array.isArray(criticalities) ? criticalities : criticalities?.results ?? [])[0]?.id;
      if (!categoryId || !criticalityId) throw new Error('No category or criticality found');

      const createRes = await inspectorPage.request.post(`${BASE_URL}/api/v1/defects/`, {
        data: {
          object_id: objectId,
          category_id: categoryId,
          criticality_id: criticalityId,
          title: 'Lifecycle E2E дефект',
          description: 'Описание для полного цикла E2E',
          assigned_contractor_id: contractorId,
        },
        headers: { 'Content-Type': 'application/json' },
      });
      if (!createRes.ok()) throw new Error(`Defect create failed: ${createRes.status()} ${await createRes.text()}`);
      const created = await createRes.json();
      const defectId = created?.id ?? created?.data?.id;
      if (!defectId) throw new Error(`Defect create response missing id: ${JSON.stringify(created)}`);

      const statusesRes = await inspectorPage.request.get(`${BASE_URL}/api/v1/defects/statuses/`);
      const statusesData = await statusesRes.json();
      const statuses = statusesData?.results ?? (Array.isArray(statusesData) ? statusesData : []);
      const assignedStatus = statuses.find((s: { code?: string }) => s?.code === 'ASSIGNED');
      if (!assignedStatus?.id) throw new Error('ASSIGNED status not found');
      const changeStatusRes = await inspectorPage.request.post(
        `${BASE_URL}/api/v1/defects/${defectId}/status/`,
        {
          data: { status_id: assignedStatus.id },
          headers: { 'Content-Type': 'application/json' },
        }
      );
      if (!changeStatusRes.ok()) {
        throw new Error(`Change status failed: ${changeStatusRes.status()} ${await changeStatusRes.text()}`);
      }

      const acceptRes = await contractorPage.request.post(
        `${CONTRACTOR_URL}/api/v1/defects/${defectId}/accept/`,
        { headers: { 'Content-Type': 'application/json' } }
      );
      if (!acceptRes.ok()) {
        throw new Error(`Accept work failed: ${acceptRes.status()} ${await acceptRes.text()}`);
      }

      const testImagePath = path.join(process.cwd(), 'fixtures', 'test-image.png');
      const imageBuffer = fs.readFileSync(testImagePath);
      const uploadRes = await contractorPage.request.post(
        `${CONTRACTOR_URL}/api/v1/defects/${defectId}/media/`,
        {
          multipart: {
            file: {
              name: 'test-image.png',
              mimeType: 'image/png',
              buffer: imageBuffer,
            },
            file_type: 'IMAGE',
          },
        }
      );
      if (!uploadRes.ok()) {
        throw new Error(`Media upload failed: ${uploadRes.status()} ${await uploadRes.text()}`);
      }

      const submitRes = await contractorPage.request.post(
        `${CONTRACTOR_URL}/api/v1/defects/${defectId}/submit-resolution/`,
        {
          data: { comment: 'Работы выполнены по lifecycle E2E' },
          headers: { 'Content-Type': 'application/json' },
        }
      );
      if (!submitRes.ok()) {
        throw new Error(`Submit resolution failed: ${submitRes.status()} ${await submitRes.text()}`);
      }

      const confirmRes = await inspectorPage.request.post(
        `${BASE_URL}/api/v1/defects/${defectId}/confirm/`,
        {
          data: { comment: '' },
          headers: { 'Content-Type': 'application/json' },
        }
      );
      if (!confirmRes.ok()) {
        throw new Error(`Confirm failed: ${confirmRes.status()} ${await confirmRes.text()}`);
      }

      const finalRes = await inspectorPage.request.get(`${BASE_URL}/api/v1/defects/${defectId}/`);
      if (!finalRes.ok()) throw new Error(`Get defect failed: ${finalRes.status()}`);
      const finalDefect = await finalRes.json();
      const statusCode = finalDefect?.status?.code ?? finalDefect?.status_code;
      expect(statusCode).toBe('CLOSED');
    } finally {
      await inspectorContext.close();
      await contractorContext.close();
    }
  });
});
