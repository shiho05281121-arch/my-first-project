// バックエンドか画面を、決まったポートで起動する。
// ポートが使われていたら、使っているプログラムを止めてから起動する。別のポートは使わない。
//
//   node tools/start-server.js backend    バックエンド（8080番）
//   node tools/start-server.js frontend   画面（5173番）
const { execFileSync, spawn } = require('node:child_process');
const path = require('node:path');

const SERVERS = {
  backend: { port: 8080, dir: 'backend', command: ['.\\gradlew.bat', 'bootRun'] },
  frontend: { port: 5173, dir: 'frontend', command: ['npm', 'run', 'dev', '--', '--port', '5173', '--strictPort'] },
};

function run(file, args, options = {}) {
  return execFileSync(file, args, { encoding: 'utf8', ...options });
}

// そのポートで待ち受けているプログラムの番号（PID）を調べる
function listeningPids(port) {
  const pids = new Set();
  for (const line of run('netstat', ['-ano']).split('\n')) {
    const [protocol, local, remote, , pid] = line.trim().split(/\s+/);
    // 相手が 0.0.0.0:0 か [::]:0 の行が「待ち受け中」
    if (protocol === 'TCP' && local.endsWith(`:${port}`) && /^(0\.0\.0\.0|\[::\]):0$/.test(remote)) {
      pids.add(Number(pid));
    }
  }
  return [...pids];
}

// Docker のコンテナがポートを使っている場合は、コンテナを止める
// （プログラムとして止めると、Docker 全体とデータベースが止まってしまうため）
function stopContainers(port) {
  let ids;
  try {
    ids = run('docker', ['ps', '-q', '--filter', `publish=${port}`], { stdio: ['ignore', 'pipe', 'ignore'] })
      .split('\n').filter(Boolean);
  } catch {
    return; // Docker が動いていないなら、コンテナもない
  }
  for (const id of ids) {
    console.log(`ポート${port}を使っている Docker コンテナ（${id}）を止めます`);
    run('docker', ['stop', id]);
  }
}

function freePort(port) {
  stopContainers(port);
  for (const pid of listeningPids(port)) {
    const info = run('tasklist', ['/fi', `PID eq ${pid}`, '/fo', 'csv', '/nh']).split(',')[0].trim();
    console.log(`ポート${port}を使っているプログラム ${info}（PID ${pid}）を止めます`);
    try {
      run('taskkill', ['/PID', String(pid), '/F'], { stdio: 'ignore' });
    } catch {
      // すでに終了していた場合もあるので、下でもう一度確認する
    }
  }
  // 止まるまで最大10秒待つ
  for (let i = 0; i < 20; i++) {
    if (listeningPids(port).length === 0) return;
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 500);
  }
  console.error(`ポート${port}を空けられませんでした（PID ${listeningPids(port).join(', ')}）。`);
  console.error('別のポートでは起動しません。管理者権限のターミナルで実行するか、そのプログラムを終了してください。');
  process.exit(1);
}

const server = SERVERS[process.argv[2]];
if (!server) {
  console.error('使い方: node tools/start-server.js backend または frontend');
  process.exit(1);
}

const root = path.resolve(process.argv[3] ?? path.join(__dirname, '..'));

// バックエンドにはデータベースが必要
if (process.argv[2] === 'backend') {
  run('docker', ['compose', 'up', '-d', '--wait'], { cwd: root, stdio: 'inherit' });
}

freePort(server.port);

const env = { ...process.env };
if (process.argv[2] === 'backend') env.SERVER_PORT = String(server.port);

spawn('cmd.exe', ['/d', '/c', ...server.command], { cwd: path.join(root, server.dir), env, stdio: 'inherit' })
  .on('exit', (code) => process.exit(code ?? 1));
