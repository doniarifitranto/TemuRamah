const fs = require('node:fs');
const path = require('node:path');

module.exports = ({ config }) => {
  const localGoogleServices = path.join(__dirname, 'google-services.json');
  const googleServicesFile = process.env.GOOGLE_SERVICES_JSON
    || (fs.existsSync(localGoogleServices) ? localGoogleServices : undefined);
  if (process.env.EAS_BUILD === 'true' && process.env.EAS_BUILD_PLATFORM === 'android'
    && (!googleServicesFile || !fs.existsSync(googleServicesFile))) {
    throw new Error('Android push configuration is missing google-services.json from the EAS build archive.');
  }
  return {
    ...config,
    android: {
      ...config.android,
      ...(googleServicesFile ? { googleServicesFile } : {}),
    },
  };
};
