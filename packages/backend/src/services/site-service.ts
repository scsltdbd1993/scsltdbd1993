import { genesysClient } from '../lib/genesys-client.js';
import { recordAudit } from '../persistence/audit-repo.js';

export async function listSites() {
  return genesysClient.request<{ entities: any[] }>({ method: 'GET', url: '/api/v2/telephony/config/sites' });
}

export async function updateOutboundRoutes(siteId: string, actor: string) {
  const site = await genesysClient.request<any>({ method: 'GET', url: `/api/v2/telephony/config/sites/${siteId}` });
  const trunks = await genesysClient.request<{ entities: any[] }>({ method: 'GET', url: '/api/v2/telephony/providers/edges/trunks' });
  const awsTrunk = trunks.entities.find((trunk) => trunk.trunkType === 'purecloud_voice_aws' || trunk.name?.includes('purecloud_voice_aws'));
  if (!awsTrunk) {
    throw new Error('AWS trunk not found');
  }
  const internationalRoute = site.outboundRoutes?.find((route: any) => route.classification === 'International');
  if (internationalRoute) {
    internationalRoute.trunkBases = [awsTrunk, ...internationalRoute.trunkBases.filter((tb: any) => tb.id !== awsTrunk.id)];
  }
  await genesysClient.request({
    method: 'PATCH',
    url: `/api/v2/telephony/config/sites/${siteId}`,
    data: site
  });
  recordAudit({ actor, action: 'site-outbound-routes', resourceType: 'site', resourceId: siteId, diff: { internationalRoute } });
  return site;
}

export async function ensureTrunkEnabled(trunkId: string, actor: string) {
  const trunk = await genesysClient.request<any>({ method: 'GET', url: `/api/v2/telephony/providers/edges/trunks/${trunkId}` });
  if (trunk.state !== 'ENABLED') {
    await genesysClient.request({ method: 'PATCH', url: `/api/v2/telephony/providers/edges/trunks/${trunkId}`, data: { state: 'ENABLED' } });
    recordAudit({ actor, action: 'trunk-enable', resourceType: 'trunk', resourceId: trunkId, diff: { state: 'ENABLED' } });
  }
  return trunk;
}
