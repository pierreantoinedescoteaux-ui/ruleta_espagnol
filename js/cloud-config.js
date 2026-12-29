// Public Firebase Web app identifiers only. Provision from a dedicated
// project after deploying owner-only rules. A blank configuration stays local.
export const firebaseConfig=null;
export const appleEnabled=false;

// Optional alternative. Only the HTTPS Worker endpoint and public Google
// Web client ID belong here. Leave both providers null for local-only use.
export const cloudflareConfig={
  endpoint:'https://ruleta-backup-v1.pierreantoinedescoteaux.workers.dev',
  clientId:'48466768535-dvnd0220rm16apdagdbv5ra3gu8l28gl.apps.googleusercontent.com'
};
