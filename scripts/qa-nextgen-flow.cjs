// Full, synthetic, browser-only journey. Never run against a remote deployment.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const base = 'http://127.0.0.1:4173';

async function main() {
  const browser = await chromium.launch(process.env.NEXTGEN_QA_CHROME ? { executablePath: process.env.NEXTGEN_QA_CHROME } : { channel: 'chrome' });
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, serviceWorkers: 'block' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.route('**/*', route => {
      const u = new URL(route.request().url());
      if (u.origin !== base || u.pathname.startsWith('/api/')) return route.abort();
      return route.continue();
    });
    const roleNames = { mentee: /이대표/, mentor: /김멘토/, admin: /박매니저/ };
    async function role(name) {
      await page.goto(`${base}/nextgen/workspace`, { waitUntil: 'networkidle' });
      const logout = page.getByRole('button', { name: '로그아웃', exact: true });
      if (await logout.isVisible()) { await logout.click(); await page.waitForURL('**/login'); }
      await page.goto(`${base}/login?next=%2Fnextgen%2Fworkspace`, { waitUntil: 'networkidle' });
      await page.getByRole('button', { name: roleNames[name] }).click();
      await page.waitForURL('**/nextgen/workspace');
      await page.getByRole('heading', { name: '함께 걷는 다음 한 걸음' }).waitFor();
      await page.getByRole('button', { name: /나의 동행/ }).waitFor();
      assert(await page.getByText('기능 체험 모드', { exact: true }).count(), 'Only a demo build is permitted');
    }
    const success = async text => page.getByText(text, { exact: false }).last().waitFor({ state: 'visible' });
    await role('mentee');
    await page.getByRole('button', { name: '다음세대 멘토링 신청', exact: true }).click();
    await page.locator('#ng-goal').fill('가상 체험: 관심 직무 두 가지를 비교하고 질문할 현직자를 찾기');
    await page.locator('#ng-availability').fill('가상 일정: 토요일 오전');
    await page.locator('#ng-preference').fill('충분히 듣고 선택지를 함께 정리하기');
    for (const checkbox of await page.locator('.ngw-form input[type=checkbox]').all()) await checkbox.check();
    await page.getByRole('button', { name: '가상 신청 저장하기', exact: true }).click();
    await success('신청을 저장했습니다.');
    await page.getByRole('button', { name: '나의 돌아보기', exact: true }).click();
    for (const key of ['clarity', 'confidence', 'support']) await page.locator(`#check-${key}`).selectOption('2');
    await page.getByRole('button', { name: '시작점 기록 저장', exact: true }).click();
    await success('나의 돌아보기를 저장했습니다.');
    await page.reload({ waitUntil: 'networkidle' });
    assert(await page.getByText('가상 체험: 관심 직무 두 가지를 비교하고 질문할 현직자를 찾기', { exact: true }).count(), 'Application survives reload');
    console.log('Application, explicit consents, baseline and reload passed');

    await role('admin');
    await page.getByRole('button', { name: '운영 현황', exact: true }).click();
    const assignment = page.locator('.ngw-assignment').first();
    await assignment.locator('select').selectOption('mentor@demo.keepmentor');
    for (const checkbox of await assignment.locator('input[type=checkbox]').all()) await checkbox.check();
    await assignment.getByRole('button', { name: '멘토 연결 제안' }).click();
    await success('멘토를 제안했습니다.');
    assert.equal(await page.getByText('가상 체험: 관심 직무 두 가지를 비교하고 질문할 현직자를 찾기', { exact: true }).count(), 0, 'Operator cannot see personal goal');
    await role('mentee');
    await page.getByRole('button', { name: '이 멘토와 함께하기' }).click();
    await success('멘토 연결 제안을 수락했습니다.');
    await role('mentor');
    await page.getByRole('button', { name: '멘토로 수락하기' }).click();
    await success('멘토로서 제안을 수락했습니다.');
    for (let round = 1; round <= 4; round++) {
      await page.locator('#ng-round').selectOption(String(round));
      await page.locator('#ng-summary').fill(`가상 ${round}회차: 당사자의 선택 기준과 필요한 정보를 함께 확인했습니다.`);
      await page.locator('#ng-action').fill(`가상 실천 ${round}: 직접 선택한 질문 한 가지를 써보기`);
      await page.getByRole('button', { name: '만남 기록 저장', exact: true }).click();
      await success('합의한 만남 기록을 저장했습니다.');
    }
    console.log('Operator proposal, mutual acceptance and four mentor sessions passed');
    await role('mentee');
    await page.locator('.ngw-feedback-form summary').first().click();
    for (const key of ['safety', 'listening', 'agency']) await page.locator(`#${key}-1`).selectOption('4');
    await page.locator('#comment-1').fill('QA PRIVATE REFLECTION - 청년 본인에게만 보이는 가상 메모');
    await page.locator('.ngw-feedback-form').first().getByRole('button', { name: '피드백 저장' }).click();
    await success('피드백을 저장했습니다.');
    await page.getByRole('button', { name: '운영팀과 따로 대화 요청' }).click();
    await success('운영 화면에 대화 요청을 표시했습니다.');
    await page.getByRole('button', { name: '나의 돌아보기', exact: true }).click();
    for (const key of ['clarity', 'confidence', 'support']) await page.locator(`#check-${key}`).selectOption('4');
    await page.getByRole('button', { name: '마무리 기록 저장', exact: true }).click();
    await success('나의 돌아보기를 저장했습니다.');
    await page.getByRole('button', { name: '종합 성찰', exact: true }).click();
    await page.locator('#ng-learning').fill('직접 물어보면 선택지를 더 구체적으로 알 수 있었습니다.');
    await page.locator('#ng-nextstep').fill('관심 직무에 관한 질문 한 가지를 더 실천합니다.');
    await page.locator('#ng-support-plan').fill('필요하면 담당자에게 후속 만남을 요청합니다.');
    await page.getByRole('button', { name: '종합 성찰 저장', exact: true }).click();
    await success('종합 성찰을 저장했습니다.');
    await page.reload({ waitUntil: 'networkidle' });
    await page.getByText('8주 돌아보기 완료', { exact: true }).last().waitFor();
    console.log('Private feedback, support request, closing check-in and reflection persist');
    await role('mentor');
    assert.equal(await page.locator('textarea').filter({ hasText: 'QA PRIVATE' }).count(), 0);
    assert(!(await page.locator('body').innerText()).includes('QA PRIVATE REFLECTION'));
    assert.equal(await page.getByRole('button', { name: '나의 돌아보기', exact: true }).count(), 0, 'Mentor cannot access private review');
    await role('admin');
    await page.getByRole('button', { name: '운영 현황', exact: true }).click();
    await page.getByRole('button', { name: '후속 안내 완료' }).click();
    await success('지원 요청의 확인 완료를 기록했습니다.');
    assert(!(await page.locator('body').innerText()).includes('QA PRIVATE REFLECTION'));
    assert(await page.getByText('참여자 5명 미만입니다.', { exact: false }).count());
    assert.deepEqual(errors, []);
    console.log('Mentor/operator privacy, support resolution and small-group suppression passed');
  } finally { await browser.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
