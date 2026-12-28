import { ANALYZER_MODELS, getModelInfo } from './analyzerCatalog';
import { ALL_SRI_LANKA_DISTRICTS, getDefaultCoordsForDistrict, optimizeServiceRoute } from './sriLankaDistricts';
import { getServiceUrgency, getDaysUntilService } from './serviceStore';

/**
 * Intelligent DU-AI Service Copilot engine.
 * Operates locally with zero external API keys required, querying live customers & service records.
 */
export function runAiCopilotQuery(prompt, { customers = [], serviceRecords = [], privacyMode = false, canViewFullCustomerBase = false } = {}) {
  const q = (prompt || '').trim().toLowerCase();
  if (!q) {
    return {
      text: 'Ask me about overdue services, Sri Lanka district coverage, route optimization, analyzer diagnostics, or customer lookups.',
      items: []
    };
  }

  // 1. Check for district mention
  const matchedDistrict = ALL_SRI_LANKA_DISTRICTS.find((d) => q.includes(d.toLowerCase()));

  // 2. Check for analyzer model mention
  const matchedModel = ANALYZER_MODELS.find(
    (m) => q.includes(m.name.toLowerCase()) || q.includes(m.id.toLowerCase().replace(/_/g, ' '))
  );

  // 3. Route planning intent
  if (q.includes('route') || q.includes('plan') || q.includes('nearest') || q.includes('visit') || q.includes('trip')) {
    const hubDistrict = matchedDistrict || 'Colombo';
    const origin = getDefaultCoordsForDistrict(hubDistrict);

    const customerMap = new Map(customers.map((c) => [c.id, c]));
    const urgentStops = serviceRecords
      .map((r) => {
        const cust = customerMap.get(r.customerId);
        if (!cust) return null;
        const urg = getServiceUrgency(r);
        return {
          ...cust,
          serviceNumber: r.serviceNumber,
          modelType: r.modelType,
          nextServiceDate: r.nextServiceDate,
          urgencyLabel: urg.label,
          urgencyScore: urg.score
        };
      })
      .filter((s) => s && (!matchedDistrict || s.district.toLowerCase() === matchedDistrict.toLowerCase()));

    const { orderedStops, totalDistanceKm } = optimizeServiceRoute(origin, urgentStops, 5);
    if (orderedStops.length === 0) {
      return {
        text: `No active service stops found for ${hubDistrict}. Try "plan route from Colombo" or "overdue services".`,
        items: []
      };
    }
    return {
      text: `Optimal AI Route from **${hubDistrict}** (${orderedStops.length} priority stops, ~${totalDistanceKm} km total):`,
      items: orderedStops.map((s, idx) => ({
        title: `#${idx + 1} ${s.name}`,
        subtitle: `${s.district} • ${s.modelType} • ${s.serviceNumber} (${s.urgencyLabel}) • +${s.legDistanceKm} km`,
        badge: s.urgencyLabel,
        customerId: s.id,
        coords: [s.latitude, s.longitude]
      })),
      actionLabel: 'Open Route on Sri Lanka Map',
      actionTab: 'map',
      actionDistrict: matchedDistrict || 'ALL'
    };
  }

  // 4. Overdue / Due Soon / Urgency intent
  if (q.includes('overdue') || q.includes('due') || q.includes('urgent') || q.includes('pending') || q.includes('sla')) {
    const filtered = serviceRecords.filter((r) => {
      const urg = getServiceUrgency(r);
      const distOk = !matchedDistrict || (r.district || '').toLowerCase() === matchedDistrict.toLowerCase();
      const modelOk = !matchedModel || (r.modelType || '').toLowerCase() === matchedModel.name.toLowerCase();
      if (q.includes('overdue')) return urg.code === 'OVERDUE' && distOk && modelOk;
      if (q.includes('pending')) return urg.code === 'PARTS' && distOk && modelOk;
      return (urg.code === 'OVERDUE' || urg.code === 'DUE_SOON' || urg.code === 'PARTS') && distOk && modelOk;
    });

    const overdueCount = serviceRecords.filter((r) => getServiceUrgency(r).code === 'OVERDUE').length;
    const dueSoonCount = serviceRecords.filter((r) => getServiceUrgency(r).code === 'DUE_SOON').length;

    return {
      text: `Found **${filtered.length}** matching priority service records${matchedDistrict ? ` in ${matchedDistrict}` : ''}. Overall fleet: **${overdueCount} Overdue**, **${dueSoonCount} Due within 14 days**.`,
      items: filtered.slice(0, 6).map((r) => {
        const urg = getServiceUrgency(r);
        return {
          title: `${r.serviceNumber} — ${r.customerName}`,
          subtitle: `${r.modelType} • Service: ${r.serviceDate} → Next: ${r.nextServiceDate} • ${r.engineerName}`,
          badge: urg.label,
          customerId: r.customerId
        };
      }),
      actionLabel: 'View in Service Registry',
      actionTab: 'services'
    };
  }

  // 5. Analyzer Diagnostics / Checklist intent
  if (matchedModel && (q.includes('error') || q.includes('fix') || q.includes('check') || q.includes('troubleshoot') || q.includes('pm') || q.includes('manual') || q.includes('diagnostic'))) {
    const info = getModelInfo(matchedModel.name);
    return {
      text: `**${info.name}** (${info.manufacturer} • ${info.category}) — Standard PM Interval: **${info.defaultIntervalDays} days**\n\n**PM Checklist:**\n• ${info.checklist.join('\n• ')}\n\n**Common Diagnostics:**\n• ${info.diagnostics.join('\n• ')}`,
      items: []
    };
  }

  // 6. Customer / District search intent
  const matchingCustomers = customers.filter((c) => {
    if (matchedDistrict && c.district.toLowerCase() !== matchedDistrict.toLowerCase()) return false;
    if (q.includes('gov') || q.includes('government')) return c.sectorCategory === 'Government';
    if (q.includes('private')) return c.sectorCategory === 'Private';
    if (q.includes('hospital')) return c.facilityType.toLowerCase().includes('hospital');
    // keyword search
    const tokens = q.replace(/show|find|list|customers|customer|labs|in|at|the|me|for|all/g, '').trim().split(/\s+/).filter((t) => t.length > 2);
    if (tokens.length === 0) return Boolean(matchedDistrict);
    const hay = `${c.name} ${c.district} ${c.address} ${c.code}`.toLowerCase();
    return tokens.every((t) => hay.includes(t));
  });

  if (matchingCustomers.length > 0) {
    if (!canViewFullCustomerBase) {
      return {
        text: `Found ${matchingCustomers.length} matching facilities (showing Laboratory Name & Account Holder only — full customer base is restricted to Developer):`,
        items: matchingCustomers.slice(0, 6).map((c) => ({
          title: c.name,
          subtitle: `Account Holder: ${c.contactPerson || c.salesRep || 'N/A'}`,
          badge: c.district,
          customerId: c.id
        }))
      };
    }
    return {
      text: `Located **${matchingCustomers.length}** Mediccon customer facilities${matchedDistrict ? ` in ${matchedDistrict}` : ''}${privacyMode ? ' (Privacy Shield active)' : ''}:`,
      items: matchingCustomers.slice(0, 6).map((c) => ({
        title: c.name,
        subtitle: `${c.facilityType} (${c.sectorCategory}) • ${c.district} • Rep: ${c.salesRep}`,
        badge: c.district,
        customerId: c.id,
        coords: [c.latitude, c.longitude]
      })),
      actionLabel: 'Explore Customer Base',
      actionTab: 'customers'
    };
  }

  // 7. Summary / Help fallback
  const total = customers.length;
  const gov = customers.filter((c) => c.sectorCategory === 'Government').length;
  const totalSrv = serviceRecords.length;
  const healthy = serviceRecords.filter((r) => {
    const d = getDaysUntilService(r.nextServiceDate);
    return d !== null && d > 14;
  }).length;

  return {
    text: `**DU-AI Service Copilot Summary:**\n• Customer Base: **${total}** facilities (${gov} Government, ${total - gov} Private) across 25 districts.\n• Active Service Logs: **${totalSrv}** (${healthy} healthy).\n\nTry asking:\n• *"Show overdue services"*\n• *"Plan route from Kandy"*\n• *"iFlash 1200 troubleshooting"*\n• *"Find Asiri labs in Colombo"*`,
    items: []
  };
}