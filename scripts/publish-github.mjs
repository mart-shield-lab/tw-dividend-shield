import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const gitDir = `${root}/.git`;
const remoteUrl = 'https://github.com/olan0917-bot/tw-dividend-shield.git';

function runGit(args, { allowFailure = false } = {}) {
  const result = spawnSync('git', args, { cwd: root, stdio: 'inherit', windowsHide: false });
  if (result.error) throw result.error;
  if (result.status !== 0 && !allowFailure) {
    throw new Error(`git ${args.join(' ')} 執行失敗（結束碼 ${result.status ?? '未知'}）。`);
  }
  return result.status;
}

try {
  if (!fs.existsSync(gitDir)) runGit(['init']);
  runGit(['config', '--local', 'user.name', 'olan0917-bot']);
  runGit(['config', '--local', 'user.email', 'olan0917-bot@users.noreply.github.com']);

  const remoteCheck = spawnSync('git', ['remote', 'get-url', 'origin'], {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
    windowsHide: false,
  });
  if (remoteCheck.error) throw remoteCheck.error;
  if (remoteCheck.status === 0) runGit(['remote', 'set-url', 'origin', remoteUrl]);
  else runGit(['remote', 'add', 'origin', remoteUrl]);

  runGit(['add', '-A']);
  const status = spawnSync('git', ['status', '--porcelain'], {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
    windowsHide: false,
  });
  if (status.error) throw status.error;
  if (status.status !== 0) throw new Error('無法檢查 Git 工作目錄狀態。');
  if (status.stdout.trim()) runGit(['commit', '-m', 'Update tw-dividend-shield site']);

  runGit(['branch', '-M', 'main']);
  runGit(['push', '-u', 'origin', 'main']);
  console.log('\n發布成功！網站網址：https://olan0917-bot.github.io/tw-dividend-shield/');
} catch (error) {
  console.error(`\n發布失敗：${error.message}`);
  process.exitCode = 1;
}
