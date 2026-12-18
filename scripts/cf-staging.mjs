import { spawnSync } from "node:child_process";

const shouldDeploy = process.argv.includes("--deploy");
const npxCmd = process.platform === "win32" ? "npx.cmd" : "npx";

const stagingEnv = {
  ...process.env,
  CLOUDFLARE_BUILD: "1",
  NEXT_PUBLIC_APP_ENV: "staging",
  NEXT_PUBLIC_SITE_URL: "https://dev.applin.com.br",
  BLOG_CDN_BASE_URL: "https://cdn.applin.com.br",
  NEXT_PUBLIC_FUNNEL_ENABLED: "true",
};

function run(args) {
  const res = spawnSync(npxCmd, args, {
    stdio: "inherit",
    env: stagingEnv,
    shell: process.platform === "win32",
  });
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}

run(["opennextjs-cloudflare", "build"]);

if (shouldDeploy) {
  run(["opennextjs-cloudflare", "deploy", "--env", "staging"]);
}
