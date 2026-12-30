/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    // Retire the old sample dashboards and banking screens; keep source history.
    const routes = {
      agents:'/demo', agentic:'/demo', risk:'/dashboard', ml:'/sources',
      multimodal:'/sources', 'fraud-guard':'/sources', enroll:'/demo',
      payouts:'/flow', blockchain:'/flow', yono:'/demo', judge:'/sources',
      architecture:'/sources', 'sbi-apis':'/sources', 'india-stack':'/sources',
      regulatory:'/sources', readiness:'/sources', scalability:'/sources',
      impact:'/sources', business:'/sources', 'sbi-pl':'/sources', sustainability:'/sources',
      pitch:'/', deck:'/', story:'/', team:'/sources',
    };
    return Object.entries(routes).map(([source,destination]) => ({source:'/'+source,destination,permanent:false}));
  },
  async headers() {
    return [
      {source:'/:path*',headers:[
        {key:'X-Content-Type-Options',value:'nosniff'},
        {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
        {key:'X-Frame-Options',value:'DENY'},
        {key:'Content-Security-Policy',value:"frame-ancestors 'none'; base-uri 'self'; object-src 'none'"},
        {key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'},
      ]},
      {source:'/api/:path*',headers:[{key:'X-AgroShield-Mode',value:'research-prototype-no-real-settlement'}]},
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          { key: 'Access-Control-Allow-Methods', value: 'GET,POST,OPTIONS' },
          { key: 'Access-Control-Allow-Headers', value: 'Content-Type, X-Judge-Key' },
          { key: 'Cache-Control', value: 'no-store' },
        ],
      },
    ];
  },
};
module.exports = nextConfig;
