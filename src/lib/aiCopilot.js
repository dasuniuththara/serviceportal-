import { ANALYZER_MODELS, ENGINEERS, getModelInfo } from './analyzerCatalog';
import { ALL_SRI_LANKA_DISTRICTS, getDefaultCoordsForDistrict, optimizeServiceRoute } from './sriLankaDistricts';
import { getServiceUrgency, getDaysUntilService } from './serviceStore';

function matchAnalyzerModel(q) {
  const compact = q.replace(/[\s\-_]/g, '');
  return ANALYZER_MODELS.find((m) => {
    const nameLower = m.name.toLowerCase();
    const idLower = m.id.toLowerCase().replace(/_/g, ' ');
    const nameCompact = nameLower.replace(/[\s\-_]/g, '');
    return (
      q.includes(nameLower) ||
      q.includes(idLower) ||
      compact.includes(nameCompact) ||
      nameLower.split(' ').some((tok) => tok.length >= 4 && q.includes(tok))
    );
  });
}

function matchEngineer(q) {
  return ENGINEERS.find((e) => {
    const shortName = e.name.toLowerCase().split(' ')[0];
    return shortName.length >= 3 && q.includes(shortName);
  });
}

/**
 * Fine-tuned DU-AI Service Copilot engine.
 * Queries live service records, real Mediccon engineers, Sri Lanka routes, and analyzer diagnostics.
 */
export function runAiCopilotQuery(prompt, { customers = [], serviceRecords = [], privacyMode = false, canViewFullCustomerBase = false } = {}) {
  const q = (prompt || '').trim().toLowerCase();
  if (!q) {
    return {
      text: 'Ask me about a Service # (e.g. SRV-2026-1001), an engineer (e.g. Yasath, Isuru), overdue PMs, Sri Lanka route planning, or analyzer diagnostics.',
      items: []
    };
  }

  const matchedDistrict = ALL_SRI_LANKA_DISTRICTS.find((d) => q.includes(d.toLowerCase()));
  const matchedModel = matchAnalyzerModel(q);
  const matchedEngineer = matchEngineer(q);

  // 1. Direct Service Number lookup (e.g. SRV-2026-1001 or 1001)
  const srvMatch = q.match(/srv[-\s]?\d{4}[-\s]?\d{3,5}/i);
  if (srvMatch) {
    const token = srvMatch[0].replace(/\s+/g, '').toLowerCase();
    const found = serviceRecords.filter((r) => (r.serviceNumber || '').toLowerCase().includes(token));
    if (found.length > 0) {
      return {
        text: `Found **${found.length}** matching Service Record(s):`,
        items: found.slice(0, 5).map((r) => {
          const urg = getServiceUrgency(r);
          return {
            title: `${r.serviceNumber} — ${r.customerName}`,
            subtitle: `${r.modelType} (${r.serialNumber}) • Serviced: ${r.serviceDate} • Next: ${r.nextServiceDate} • Eng: ${r.engineerName}`,
            badge: urg.label,
            customerId: r.customerId
          };
        }),
        actionLabel: 'Open Service Registry',
        actionTab: 'services'
      };
    }
    return {
      text: `No service record found matching **${srvMatch[0].toUpperCase()}**. You can create it using **+ Log Service**.`,
      items: []
    };
  }

  // 2. Engineer workload lookup
  if (matchedEngineer && !matchedModel) {
    const engRecords = serviceRecords.filter((r) =>
      (r.engineerName || '').toLowerCase().includes(matchedEngineer.name.toLowerCase().split(' ')[0])
    );
    const overdue = engRecords.filter((r) => getServiceUrgency(r).code === 'OVERDUE').length;
    return {
      text: `**${matchedEngineer.fullName}** (${matchedEngineer.role})\n• Assigned Service Logs: **${engRecords.length}** (${overdue} Overdue)\n• Coverage: ${matchedEngineer.region}`,
      items: engRecords.slice(0, 6).map((r) => {
        const urg = getServiceUrgency(r);
        return {
          title: `${r.serviceNumber} — ${r.customerName}`,
          subtitle: `${r.modelType} • Next Service: ${r.nextServiceDate} • ${r.district}`,
          badge: urg.label,
          customerId: r.customerId
        };
      }),
      actionLabel: 'View in Service Registry',
      actionTab: 'services'
    };
  }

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
        text: `No active service logs scheduled${matchedDistrict ? ` in ${matchedDistrict}` : ''} yet. Log services first or open the **Sri Lanka AI Map** to inspect facilities.`,
        items: [],
        actionLabel: 'Open Sri Lanka AI Map',
        actionTab: 'map'
      };
    }
    return {
      text: `Optimal AI Dispatch Route from **${hubDistrict}** (${orderedStops.length} stops, ~${totalDistanceKm} km total):`,
      items: orderedStops.map((s, idx) => ({
        title: `#${idx + 1} ${s.name}`,
        subtitle: `${s.district} • ${s.modelType} • ${s.serviceNumber} (${s.urgencyLabel}) • +${s.legDistanceKm} km`,
        badge: s.urgencyLabel,
        customerId: s.id,
        coords: [s.latitude, s.longitude]
      })),
      actionLabel: 'Open Route on Sri Lanka Map',
      actionTab: 'map'
    };
  }

  // 4. Overdue / Due Soon / Pending / SLA intent
  if (q.includes('overdue') || q.includes('due') || q.includes('urgent') || q.includes('pending') || q.includes('sla') || q.includes('today') || q.includes('week')) {
    const filtered = serviceRecords.filter((r) => {
      const urg = getServiceUrgency(r);
      const distOk = !matchedDistrict || (r.district || '').toLowerCase() === matchedDistrict.toLowerCase();
      const modelOk = !matchedModel || (r.modelType || '').toLowerCase() === matchedModel.name.toLowerCase();
      if (q.includes('overdue')) return urg.code === 'OVERDUE' && distOk && modelOk;
      if (q.includes('pending')) return urg.code === 'PARTS' && distOk && modelOk;
      if (q.includes('today')) return getDaysUntilService(r.nextServiceDate) === 0 && distOk && modelOk;
      return (urg.code === 'OVERDUE' || urg.code === 'DUE_SOON' || urg.code === 'PARTS') && distOk && modelOk;
    });

    const overdueCount = serviceRecords.filter((r) => getServiceUrgency(r).code === 'OVERDUE').length;
    const dueSoonCount = serviceRecords.filter((r) => getServiceUrgency(r).code === 'DUE_SOON').length;

    return {
      text: `Found **${filtered.length}** matching priority service records${matchedDistrict ? ` in ${matchedDistrict}` : ''}. Fleet status: **${overdueCount} Overdue**, **${dueSoonCount} Due within 14d**.`,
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
  if (matchedModel) {
    const info = getModelInfo(matchedModel.name);
    const modelLogs = serviceRecords.filter((r) => (r.modelType || '').toLowerCase() === info.name.toLowerCase());
    return {
      text: `**${info.name}** (${info.manufacturer} • ${info.category})\n• Default PM Cycle: **${info.defaultIntervalDays} days** • Active Logs: **${modelLogs.length}**\n\n**PM Checklist:**\n• ${info.checklist.join('\n• ')}\n\n**Troubleshooting Tips:**\n• ${info.diagnostics.join('\n• ')}`,
      items: modelLogs.slice(0, 4).map((r) => ({
        title: `${r.serviceNumber} — ${r.customerName}`,
        subtitle: `Next: ${r.nextServiceDate} • Eng: ${r.engineerName}`,
        badge: getServiceUrgency(r).label,
        customerId: r.customerId
      }))
    };
  }

  // 6. Summary / KPI / Help intent
  if (q.includes('summary') || q.includes('status') || q.includes('kpi') || q.includes('help') || q.includes('hi') || q.includes('hello')) {
    const overdue = serviceRecords.filter((r) => getServiceUrgency(r).code === 'OVERDUE').length;
    const dueSoon = serviceRecords.filter((r) => getServiceUrgency(r).code === 'DUE_SOON').length;
    const parts = serviceRecords.filter((r) => getServiceUrgency(r).code === 'PARTS').length;
    const healthy = serviceRecords.filter((r) => getServiceUrgency(r).code === 'HEALTHY').length;

    return {
      text: `**DU-AI Operations Summary:**\n• Active Service Logs: **${serviceRecords.length}** (${overdue} Overdue, ${dueSoon} Due Soon, ${parts} Parts Pending, ${healthy} Healthy)\n• Sri Lanka Network: **${customers.length}** Mediccon facilities across 25 districts.\n\nTry asking:\n• *"SRV-2026-1001"*\n• *"Yasath jobs"* or *"Isuru"*\n• *"iFlash 1200 troubleshooting"*\n• *"Plan route from Kandy"*`,
      items: []
    };
  }

  // 7. Customer / District search intent
  const matchingCustomers = customers.filter((c) => {
    if (matchedDistrict && c.district.toLowerCase() !== matchedDistrict.toLowerCase()) return false;
    if (q.includes('gov') || q.includes('government')) return c.sectorCategory === 'Government';
    if (q.includes('private')) return c.sectorCategory === 'Private';
    if (q.includes('hospital')) return c.facilityType.toLowerCase().includes('hospital');
    const tokens = q.replace(/show|find|list|customers|customer|labs|lab|in|at|the|me|for|all/g, '').trim().split(/\s+/).filter((t) => t.length > 2);
    if (tokens.length === 0) return Boolean(matchedDistrict);
    const hay = `${c.name} ${c.district} ${c.contactPerson} ${c.salesRep}`.toLowerCase();
    return tokens.every((t) => hay.includes(t));
  });

  if (matchingCustomers.length > 0) {
    if (!canViewFullCustomerBase) {
      return {
        text: `Found **${matchingCustomers.length}** matching facilities (showing **Laboratory Name & Account Holder** only):`,
        items: matchingCustomers.slice(0, 6).map((c) => ({
          title: c.name,
          subtitle: `Account Holder: ${c.contactPerson || c.salesRep || 'N/A'}`,
          badge: c.district,
          customerId: c.id
        }))
      };
    }
    return {
      text: `Located **${matchingCustomers.length}** Mediccon facilities${matchedDistrict ? ` in ${matchedDistrict}` : ''}${privacyMode ? ' (Privacy Shield active)' : ''}:`,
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

  return {
    text: `I couldn't find an exact match for "${prompt}". Try searching by **Service #**, **Engineer name** (e.g. Yasath, Isuru), **Analyzer model** (e.g. Selectra Pro XL, iFlash 1200), or **District** (e.g. Kandy, Galle).`,
    items: []
  };
}