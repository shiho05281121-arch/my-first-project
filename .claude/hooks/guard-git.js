// Claude Code がコマンドを実行する前に呼ばれ、開発ルール（CLAUDE.md）に違反するものを止める。
// 終了コード 2 で止まり、標準エラーの文章が Claude に伝わる。
const { execFileSync } = require('node:child_process');

const BRANCH_NAME = /^(feature|fix|docs|chore)\/[0-9]+-[a-z0-9-]+$/;

function currentBranch(cwd) {
  try {
    return execFileSync('git', ['branch', '--show-current'], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  } catch {
    return '';
  }
}

// git のサブコマンドと、その後ろの引数を取り出す（git -C <dir> などの前置きは飛ばす）
function parseGit(words) {
  const start = words.findIndex((w) => /(^|[\\/])git(\.exe)?$/.test(w));
  if (start === -1) return null;
  let i = start + 1;
  while (i < words.length && words[i].startsWith('-')) {
    i += words[i] === '-C' || words[i] === '-c' ? 2 : 1;
  }
  return { sub: words[i], args: words.slice(i + 1) };
}

function newBranchName({ sub, args }) {
  if (sub === 'switch' || sub === 'checkout') {
    const flag = args.findIndex((a) => ['-c', '-C', '-b', '-B', '--create'].includes(a));
    return flag === -1 ? null : args[flag + 1];
  }
  if (sub === 'branch') {
    if (args.some((a) => ['-m', '-M', '--move'].includes(a))) return args[args.length - 1];
    return args.length && !args[0].startsWith('-') ? args[0] : null;
  }
  return null;
}

function check(command, cwd) {
  let branch = currentBranch(cwd);
  // 引用符の中（コミットメッセージや本文）は判定の対象にしない
  const stripped = command.replace(/'[^']*'|"(\\.|[^"\\])*"/g, (s) => (/\s/.test(s) ? '""' : s.slice(1, -1)));

  for (const segment of stripped.split(/&&|\|\||[;|\n&]/)) {
    const words = segment.trim().split(/\s+/);

    // 指示されたマージは gh pr merge で行う（実行前の確認は settings.json の ask が出す）
    if (/\bgh\s+pr\s+merge\b/.test(segment) && /\s--(admin|auto)\b/.test(segment)) {
      return 'マージに --admin や --auto は使えません。';
    }
    if (/\bgh\s+api\b/.test(segment) && /\/merges?\b|mergePullRequest/.test(command)) {
      return 'API でのマージはできません。利用者の指示があるときに、gh pr merge を使ってください。';
    }

    const git = parseGit(words);
    if (!git) continue;

    const name = newBranchName(git);
    if (name && !BRANCH_NAME.test(name)) {
      return `ブランチ名「${name}」はルール違反です。「種類/イシュー番号-説明」（例：feature/12-add-task-api）にしてください。`;
    }

    if (git.sub === 'switch' || git.sub === 'checkout') {
      // 「--」付きはファイルを元に戻す操作なので、ブランチは変わらない
      if (!git.args.includes('--')) {
        branch = name || git.args.find((a) => !a.startsWith('-')) || branch;
      }
      continue;
    }

    if (['commit', 'merge', 'cherry-pick', 'revert', 'rebase'].includes(git.sub) && branch === 'main') {
      // main を最新にするだけの fast-forward は許可する
      if (!(git.sub === 'merge' && git.args.includes('--ff-only'))) {
        return `main で git ${git.sub} はできません。イシューを用意して、作業ブランチに切り替えてください。`;
      }
    }

    if (git.sub === 'push') {
      if (git.args.some((a) => /^(--force|--force-with-lease|--mirror|--all)(=|$)|^-[a-z]*f|^\+/.test(a))) {
        return '強制プッシュや、まとめてプッシュ（--all、--mirror）は禁止です。';
      }
      const targets = git.args.filter((a) => !a.startsWith('-')).slice(1);
      const toMain = targets.some((t) => /^(refs\/heads\/)?main$/.test(t.split(':').pop()));
      const onMain = branch === 'main' && (targets.length === 0 || targets.includes('HEAD'));
      if (toMain || onMain) {
        return 'main への直接プッシュは禁止です。作業ブランチをプッシュして、プルリクエストを作ってください。';
      }
    }
  }
  return null;
}

let input = '';
process.stdin.on('data', (chunk) => (input += chunk));
process.stdin.on('end', () => {
  const { tool_input: toolInput = {}, cwd = process.cwd() } = JSON.parse(input);
  const reason = check(toolInput.command || '', cwd);
  if (reason) {
    process.stderr.write(`[開発ルール] ${reason}`);
    process.exit(2);
  }
});
