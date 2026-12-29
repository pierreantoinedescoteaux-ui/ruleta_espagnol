import {createRemoteJWKSet} from 'jose';
import {identity} from './identity.js';
import {service} from './service.js';

const keys=createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));
export default service('https://pierreantoinedescoteaux-ui.github.io',
  (credential,nonce,clientId)=>identity(keys,credential,nonce,clientId));
