/** Static, clearly labelled scenario baselines for the dashboard. */
import { NextRequest, NextResponse } from 'next/server';
import drought from '../../../../public/scenarios/drought.json';
import flood from '../../../../public/scenarios/flood.json';
import normal from '../../../../public/scenarios/normal.json';

const scenarios = { drought, flood, normal };
const districtScenarios: Record<string, keyof typeof scenarios> = {
  barmer: 'drought', jodhpur: 'drought', latur: 'drought', nashik: 'drought',
  warangal: 'drought', adilabad: 'drought', khammam: 'flood', puri: 'flood', ludhiana: 'normal',
};

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const district = (searchParams.get('district') ?? 'barmer').toLowerCase();
  const requested = searchParams.get('scenario');
  if (requested && !Object.hasOwn(scenarios, requested)) {
    return NextResponse.json({ error: 'Unknown scenario' }, { status: 400 });
  }
  const key = (requested ?? districtScenarios[district] ?? 'drought') as keyof typeof scenarios;
  const baseline = scenarios[key];
  return NextResponse.json({
    ...baseline,
    source: 'cache',
    cacheReason: 'Showing simulated scenario baseline; live feeds are not connected here.',
    servedAt: new Date().toISOString(),
  }, { headers: { 'Cache-Control': 'no-store', 'X-Oracle-Source': 'cache' } });
}
