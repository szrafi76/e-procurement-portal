/* ============================================================================
   E-Procurement — Complete Figma Redesign Dataset
   Excludes BIN section. ALL timestamps use 12-hour AM/PM format.
   ============================================================================ */

export const EPROC_DATA = {
  users: {
    md: { name: 'Nasreen Haque', role: 'Managing Director', initials: 'NH', first: 'Nasreen' },
    buyer: { name: 'Rafi Zaman', role: 'Buyer', initials: 'RZ', first: 'Rafi' }
  },

  entities: [
    { id: 'northwind', initials: 'NF', name: 'Northwind Foods', fullName: 'Northwind Foods & Beverages', slug: 'northwind.eproc.app' },
    { id: 'gazipur', initials: 'GR', name: 'Gazipur Refinery P100', fullName: 'Gazipur Refinery Plant (P100)', slug: 'gazipur-p100.eproc.app' },
    { id: 'chattogram', initials: 'CF', name: 'Chattogram Food Plant', fullName: 'Chattogram Food Plant (P200)', slug: 'ctg-p200.eproc.app' }
  ],

  periods: [
    {
      id: 'this_month',
      label: 'This Month',
      kpis: [
        { route: 'requisitions', label: 'Open Requisitions', icon: 'doc', tone: 'blue', value: '13', pill: 'BDT 4.81 Cr', pillTone: 'blue', foot: '2 drafts • 11 ready for RFQ', spark: [18, 28, 24, 38, 34, 54, 48, 72] },
        { route: 'rfqs', label: 'Quoting & Auctions', icon: 'pulse', tone: 'cyan', value: '02', pill: '1 Live Auction', pillTone: 'green', foot: '1 bid opening waiting', spark: [16, 16, 30, 38, 52, 62, 74, 88] },
        { route: 'eval-tech', label: 'Under Evaluation', icon: 'eval', tone: 'purple', value: '03', pill: '1 Tech • 2 Comm', pillTone: 'purple', foot: '3 lines ready for CS review', spark: [14, 36, 46, 42, 64, 62, 82, 84] },
        { route: 'awards', label: 'Award & Active POs', icon: 'award', tone: 'green', value: '03', pill: '1 Award • 2 POs', pillTone: 'green', foot: '0 open backlog in ERP', spark: [18, 24, 34, 42, 54, 66, 78, 92] }
      ],
      trend: [
        { month: 'Jul', full: 'Jul 2026', value: 2.45, prev: 2.10, reqs: 7 },
        { month: 'Aug', full: 'Aug 2026', value: 3.12, prev: 2.75, reqs: 9 },
        { month: 'Sep', full: 'Sep 2026', value: 2.86, prev: 2.52, reqs: 8 },
        { month: 'Oct', full: 'Oct 2026', value: 3.58, prev: 3.20, reqs: 11 },
        { month: 'Nov', full: 'Nov 2026', value: 4.81, prev: 3.92, reqs: 13, peak: true },
        { month: 'Dec', full: 'Dec 2026', value: 3.64, prev: 3.40, reqs: 10 }
      ],
      categories: [
        { name: 'Buildings and utilities', valueLakh: 180.0, reqs: 2 },
        { name: 'Oils and fats', valueLakh: 52.5, reqs: 1 },
        { name: 'Machinery', valueLakh: 48.0, reqs: 1 },
        { name: 'Lubricants', valueLakh: 43.2, reqs: 1 },
        { name: 'Fruit concentrates', valueLakh: 36.6, reqs: 1 },
        { name: 'Dairy', valueLakh: 30.9, reqs: 1 },
        { name: 'Sweeteners', valueLakh: 30.2, reqs: 1 },
        { name: 'Cocoa', valueLakh: 15.0, reqs: 1 },
        { name: 'Gases', valueLakh: 12.9, reqs: 1 },
        { name: 'Facility services', valueLakh: 11.5, reqs: 1 },
        { name: 'Flour, grains & flavours', valueLakh: 20.3, reqs: 2 }
      ],
      totalLabel: 'BDT 4.81 Cr',
      totalReqs: 13
    },
    {
      id: 'last_month',
      label: 'Last Month',
      kpis: [
        { route: 'requisitions', label: 'Open Requisitions', icon: 'doc', tone: 'blue', value: '11', pill: 'BDT 3.58 Cr', pillTone: 'blue', foot: '1 draft • 10 converted to RFQ', spark: [12, 22, 28, 30, 44, 41, 55, 62] },
        { route: 'rfqs', label: 'Quoting & Auctions', icon: 'pulse', tone: 'cyan', value: '04', pill: '2 Live Auctions', pillTone: 'green', foot: 'All bid windows closed', spark: [24, 34, 40, 38, 46, 55, 58, 70] },
        { route: 'eval-tech', label: 'Under Evaluation', icon: 'eval', tone: 'purple', value: '02', pill: '1 Tech • 1 Comm', pillTone: 'purple', foot: 'Completed within SLA', spark: [22, 28, 32, 30, 40, 48, 52, 60] },
        { route: 'awards', label: 'Award & Active POs', icon: 'award', tone: 'green', value: '06', pill: '2 Awards • 4 POs', pillTone: 'green', foot: '6 synced to ERP successfully', spark: [20, 32, 42, 48, 58, 66, 74, 82] }
      ],
      trend: [
        { month: 'Jul', full: 'Jul 2026', value: 2.10, prev: 1.90, reqs: 6 },
        { month: 'Aug', full: 'Aug 2026', value: 2.75, prev: 2.40, reqs: 8 },
        { month: 'Sep', full: 'Sep 2026', value: 2.52, prev: 2.35, reqs: 7 },
        { month: 'Oct', full: 'Oct 2026', value: 3.58, prev: 2.95, reqs: 11, peak: true },
        { month: 'Nov', full: 'Nov 2026', value: 3.12, prev: 2.88, reqs: 9 },
        { month: 'Dec', full: 'Dec 2026', value: 2.90, prev: 2.60, reqs: 8 }
      ],
      categories: [
        { name: 'Buildings and utilities', valueLakh: 112.0, reqs: 2 },
        { name: 'Oils and fats', valueLakh: 49.5, reqs: 2 },
        { name: 'Machinery', valueLakh: 42.0, reqs: 1 },
        { name: 'Fruit concentrates', valueLakh: 38.4, reqs: 1 },
        { name: 'Sweeteners', valueLakh: 33.1, reqs: 1 },
        { name: 'Lubricants', valueLakh: 29.0, reqs: 1 },
        { name: 'Dairy', valueLakh: 24.5, reqs: 1 },
        { name: 'Cocoa', valueLakh: 15.2, reqs: 1 },
        { name: 'Gases', valueLakh: 14.3, reqs: 1 }
      ],
      totalLabel: 'BDT 3.58 Cr',
      totalReqs: 11
    },
    {
      id: 'this_quarter',
      label: 'This Quarter',
      kpis: [
        { route: 'requisitions', label: 'Open Requisitions', icon: 'doc', tone: 'blue', value: '34', pill: 'BDT 12.03 Cr', pillTone: 'blue', foot: '4 drafts • 30 processed', spark: [20, 34, 38, 48, 56, 70, 78, 92] },
        { route: 'rfqs', label: 'Quoting & Auctions', icon: 'pulse', tone: 'cyan', value: '09', pill: '3 Live Auctions', pillTone: 'green', foot: '4.2% avg auction savings', spark: [18, 28, 36, 44, 58, 66, 76, 86] },
        { route: 'eval-tech', label: 'Under Evaluation', icon: 'eval', tone: 'purple', value: '07', pill: '3 Tech • 4 Comm', pillTone: 'purple', foot: '1.8 days avg review time', spark: [28, 32, 46, 52, 60, 70, 74, 80] },
        { route: 'awards', label: 'Award & Active POs', icon: 'award', tone: 'green', value: '18', pill: '5 Awards • 13 POs', pillTone: 'green', foot: '98.6% on-time ERP sync', spark: [22, 34, 46, 56, 68, 76, 86, 96] }
      ],
      trend: [
        { month: 'Jul', full: 'Jul 2026', value: 2.95, prev: 2.55, reqs: 12 },
        { month: 'Aug', full: 'Aug 2026', value: 3.45, prev: 2.90, reqs: 15 },
        { month: 'Sep', full: 'Sep 2026', value: 3.20, prev: 2.80, reqs: 14 },
        { month: 'Oct', full: 'Oct 2026', value: 3.58, prev: 3.15, reqs: 11 },
        { month: 'Nov', full: 'Nov 2026', value: 4.81, prev: 3.92, reqs: 13, peak: true },
        { month: 'Dec', full: 'Dec 2026', value: 3.64, prev: 3.40, reqs: 10 }
      ],
      categories: [
        { name: 'Buildings and utilities', valueLakh: 382.0, reqs: 6 },
        { name: 'Oils and fats', valueLakh: 165.4, reqs: 5 },
        { name: 'Machinery', valueLakh: 142.8, reqs: 4 },
        { name: 'Lubricants', valueLakh: 110.2, reqs: 4 },
        { name: 'Fruit concentrates', valueLakh: 96.5, reqs: 3 },
        { name: 'Dairy', valueLakh: 88.1, reqs: 3 },
        { name: 'Sweeteners', valueLakh: 84.0, reqs: 3 },
        { name: 'Flour, grains & flavours', valueLakh: 58.6, reqs: 2 },
        { name: 'Cocoa', valueLakh: 40.4, reqs: 2 },
        { name: 'Gases', valueLakh: 35.0, reqs: 2 }
      ],
      totalLabel: 'BDT 12.03 Cr',
      totalReqs: 34
    }
  ],

  attentionItems: [
    {
      id: 'att-1', type: 'bid_opening', highlight: 'blue', tag: 'BID OPENING', tagTone: 'blue',
      meta: '2 days overdue', metaTone: 'red',
      title: 'CIP caustic soda (RFQ-1041)', subtitle: '3 sealed vendor quotes ready to unlock',
      actionLabel: 'Open Bid →', actionStyle: 'primary', rfqCode: 'RFQ-1041',
      quotes: [
        { vendor: 'Hygiene Chem Bangladesh', amount: 'BDT 18.4 L', leadTime: '4 days', rating: '4.8', winner: true },
        { vendor: 'Meghna Chemicals Ltd.', amount: 'BDT 19.1 L', leadTime: '5 days', rating: '4.6' },
        { vendor: 'Karnaphuli Chem Corp.', amount: 'BDT 19.6 L', leadTime: '6 days', rating: '4.5' }
      ]
    },
    {
      id: 'att-2', type: 'cs_approval', highlight: 'default', tag: 'CS APPROVAL', tagTone: 'indigo',
      meta: 'BDT 48.0 L', metaTone: 'muted',
      title: 'Machinery & Chiller Spare Parts', subtitle: '2 commercial lines waiting for sign-off',
      actionLabel: 'Review', actionStyle: 'outline-blue', rfqCode: 'RFQ-1037', route: 'eval-comm-sheet'
    },
    {
      id: 'att-3', type: 'ready_award', highlight: 'default', tag: 'READY TO AWARD', tagTone: 'green',
      meta: '1 Line', metaTone: 'muted',
      title: 'Food-Grade Packaging Foil', subtitle: 'L1 vendor selected • Ready to issue PO',
      actionLabel: 'Issue PO', actionStyle: 'outline-green', rfqCode: 'RFQ-1037', route: 'awards'
    },
    {
      id: 'att-4', type: 'sync_skipped', highlight: 'amber',
      title: '2 Requisitions Skipped in Sync',
      subtitle: 'Category not set • Assign category to start RFQ',
      actionLabel: 'Fix Categories →', route: 'setup-erp'
    }
  ],

  weekDays: [
    { dow: 'Wed', num: 9, key: '9' },
    { dow: 'Thu', num: 10, key: '10' },
    { dow: 'Fri', num: 11, key: '11', hasDot: true },
    { dow: 'Sat', num: 12, key: '12' },
    { dow: 'Sun', num: 13, key: '13', hasDot: true },
    { dow: 'Mon', num: 14, key: '14' },
    { dow: 'Tue', num: 15, key: '15' }
  ],

  schedule: [
    { id: 's1', title: 'CIP caustic soda', code: 'RFQ-1041', date: '7 Dec 2026', note: 'passed 2 days ago', noteType: 'overdue', dayKey: '9' },
    { id: 's2', title: 'Sugar and food-grade CO2', code: 'RFQ-1040', date: '11 Dec 2026', note: 'in 2 days', noteType: 'upcoming', dayKey: '11' },
    { id: 's3', title: 'Palm olein, reverse auction', code: 'RFQ-1042', date: '13 Dec 2026', note: 'in 4 days', noteType: 'muted', dayKey: '13' },
    { id: 's4', title: 'Oils and concentrates for January', code: 'RFQ-1044', date: '', note: 'Draft', noteType: 'draft', dayKey: '15' }
  ],

  // Exact Requisitions v3 (768:1572) rows — ALL times 12-hour AM/PM
  requisitions: [
    { uid: '10004570-10', prNo: '10004570', itemNo: 'Item 10', title: 'Food-grade lubricant, H1, VG 68', code: '400105', category: 'Lubricants', totalNum: 4320000, total: 'BDT 43,20,000', qty: '3,000 L', expDelivery: '15 Dec 2026', dueNote: 'In 6 days', reqTime: '9:15 AM', reqDate: '12 Dec 2026', waiting: '3d', waitTone: 'plain', pg: 'BNDM', pgDesc: 'Service and indirect material', status: 'Open', rfq: '—', plant: 'Gazipur Refinery Plant (P100)', requester: 'Faruk Hossain' },
    { uid: '10004512-10', prNo: '10004512', itemNo: 'Item 10', title: 'Refined sugar, ICUMSA 45', code: '100231', category: 'Sweeteners', totalNum: 3024000, total: 'BDT 30,24,000', qty: '24,000 KG', expDelivery: '18 Dec 2026', dueNote: 'In 9 days', reqTime: '10:40 AM', reqDate: '07 Dec 2026', waiting: '11d', waitTone: 'red', pg: 'RM', pgDesc: 'Raw Material', status: 'Open', rfq: '—', selected: true, plant: 'Gazipur Refinery Plant (P100)', requester: 'Asif Mahmud' },
    { uid: '10004512-20', prNo: '10004512', itemNo: 'Item 20', title: 'Food-grade CO2', code: '100503', category: 'Gases', totalNum: 1290000, total: 'BDT 12,90,000', qty: '60,000 KG', expDelivery: '18 Dec 2026', dueNote: 'In 9 days', reqTime: '10:42 AM', reqDate: '07 Dec 2026', waiting: '11d', waitTone: 'red', pg: 'RM', pgDesc: 'Raw Material', status: 'Open', rfq: '—', selected: true, plant: 'Gazipur Refinery Plant (P100)', requester: 'Asif Mahmud' },
    { uid: '10004555-10', prNo: '10004555', itemNo: 'Item 10', title: 'Full cream milk powder 26%', code: '100245', category: 'Dairy', totalNum: 3090000, total: 'BDT 30,90,000', qty: '6,000 KG', expDelivery: '21 Dec 2026', dueNote: 'In 12 days', reqTime: '2:05 PM', reqDate: '16 Dec 2026', waiting: '5d', waitTone: 'plain', pg: 'RM', pgDesc: 'Raw Material', status: 'Open', rfq: '—', plant: 'Sirajganj Dairy Plant (P110)', requester: 'Nusrat Jahan' },
    { uid: '10004574-10', prNo: '10004574', itemNo: 'Item 10', title: 'Boiler maintenance service', code: '400222', category: 'Buildings and utilities', totalNum: 640000, total: 'BDT 6,40,000', qty: '1 JOB', expDelivery: '30 Dec 2026', dueNote: 'In 21 days', reqTime: '11:20 AM', reqDate: '19 Dec 2026', waiting: '2d', waitTone: 'plain', pg: 'BNDM', pgDesc: 'Service and indirect material', status: 'Open', rfq: '—', plant: 'Gazipur Refinery Plant (P100)', requester: 'Kamrul Islam' },
    { uid: '10004541-10', prNo: '10004541', itemNo: 'Item 10', title: 'Palm olein, RBD', code: '100403', category: 'Oils and fats', totalNum: 5250000, total: 'BDT 52,50,000', qty: '30,000 L', expDelivery: '3 Jan 2027', dueNote: 'In 25 days', reqTime: '4:10 PM', reqDate: '14 Dec 2026', waiting: '7d', waitTone: 'amber', pg: 'RM', pgDesc: 'Raw Material', status: 'Open', rfq: 'draft RFQ-1044', plant: 'Chattogram Food Plant (P200)', requester: 'Nusrat Jahan' },
    { uid: '10004541-20', prNo: '10004541', itemNo: 'Item 20', title: 'Orange juice concentrate 65 Bx', code: '100411', category: 'Fruit concentrates', totalNum: 3660000, total: 'BDT 36,60,000', qty: '12,000 KG', expDelivery: '3 Jan 2027', dueNote: 'In 25 days', reqTime: '4:12 PM', reqDate: '14 Dec 2026', waiting: '7d', waitTone: 'amber', pg: 'RM', pgDesc: 'Raw Material', status: 'Open', rfq: 'draft RFQ-1044', plant: 'Chattogram Food Plant (P200)', requester: 'Nusrat Jahan' },
    { uid: '10004572-10', prNo: '10004572', itemNo: 'Item 10', title: 'Pest control service, annual', code: '400210', category: 'Facility services', totalNum: 1150000, total: 'BDT 11,50,000', qty: '1 JOB', expDelivery: '6 Jan 2027', dueNote: 'In 28 days', reqTime: '1:30 PM', reqDate: '18 Dec 2026', waiting: '2d', waitTone: 'plain', pg: 'BNDM', pgDesc: 'Service and indirect material', status: 'Open', rfq: '—', plant: 'All Plants', requester: 'Sadia Afrin' },
    { uid: '10004530-10', prNo: '10004530', itemNo: 'Item 10', title: 'Wheat flour, biscuit grade', code: '100312', category: 'Flour, grains & flavours', totalNum: 1026000, total: 'BDT 10,26,000', qty: '18,000 KG', expDelivery: '13 Jan 2027', dueNote: 'In 35 days', reqTime: '3:18 PM', reqDate: '12 Dec 2026', waiting: '9d', waitTone: 'red', pg: 'RM', pgDesc: 'Raw Material', status: 'Open', rfq: '—', plant: 'Gazipur Refinery Plant (P100)', requester: 'Imran Chowdhury' },
    { uid: '10004528-10', prNo: '10004528', itemNo: 'Item 10', title: 'Alkalized cocoa powder 22%', code: '100290', category: 'Cocoa', totalNum: 1500000, total: 'BDT 15,00,000', qty: '3,200 KG', expDelivery: '16 Jan 2027', dueNote: 'In 38 days', reqTime: '10:05 AM', reqDate: '11 Dec 2026', waiting: '6d', waitTone: 'plain', pg: 'RM', pgDesc: 'Raw Material', status: 'Open', rfq: '—', plant: 'Chattogram Food Plant (P200)', requester: 'Asif Mahmud' },
    { uid: '10004519-10', prNo: '10004519', itemNo: 'Item 10', title: 'Chiller compressor & spares', code: '300118', category: 'Machinery', totalNum: 4800000, total: 'BDT 48,00,000', qty: '1 SET', expDelivery: '20 Jan 2027', dueNote: 'In 42 days', reqTime: '9:48 AM', reqDate: '09 Dec 2026', waiting: '8d', waitTone: 'amber', pg: 'BNDM', pgDesc: 'Service and indirect material', status: 'Open', rfq: 'RFQ-1037', plant: 'Gazipur Refinery Plant (P100)', requester: 'Tariqul Islam' },
    { uid: '10004509-10', prNo: '10004509', itemNo: 'Item 10', title: 'HVAC & utility piping upgrade', code: '400501', category: 'Buildings and utilities', totalNum: 17360000, total: 'BDT 1,73,60,000', qty: '1 LOT', expDelivery: '28 Jan 2027', dueNote: 'In 50 days', reqTime: '2:45 PM', reqDate: '05 Dec 2026', waiting: '12d', waitTone: 'red', pg: 'BNDM', pgDesc: 'Service and indirect material', status: 'Open', rfq: '—', plant: 'Gazipur Refinery Plant (P100)', requester: 'Tariqul Islam' },
    { uid: '10004502-10', prNo: '10004502', itemNo: 'Item 10', title: 'Natural vanilla flavouring', code: '100517', category: 'Flour, grains & flavours', totalNum: 1004000, total: 'BDT 10,04,000', qty: '200 KG', expDelivery: '30 Jan 2027', dueNote: 'In 52 days', reqTime: '4:22 PM', reqDate: '04 Dec 2026', waiting: '10d', waitTone: 'amber', pg: 'RM', pgDesc: 'Raw Material', status: 'Open', rfq: 'RFQ-1037', plant: 'Gazipur Refinery Plant (P100)', requester: 'Asif Mahmud' },
    // Additional non-Open PRs for tab counts
    { uid: '10004490-10', prNo: '10004490', itemNo: 'Item 10', title: 'CIP caustic soda solution', code: '100412', category: 'Chemicals', totalNum: 1840000, total: 'BDT 18,40,000', qty: '10,000 KG', expDelivery: '10 Dec 2026', dueNote: 'In RFQ', reqTime: '11:10 AM', reqDate: '01 Dec 2026', waiting: '—', waitTone: 'plain', pg: 'SNIM', pgDesc: 'Service and indirect material', status: 'In-Progress', rfq: 'RFQ-1041', plant: 'Gazipur Refinery Plant (P100)', requester: 'Sadia Afrin' },
    { uid: '10004478-10', prNo: '10004478', itemNo: 'Item 10', title: 'Safety shoes and hairnets', code: '400308', category: 'PPE & Safety', totalNum: 5712000, total: 'BDT 57,12,000', qty: '4,000 SET', expDelivery: '08 Dec 2026', dueNote: 'PO issued', reqTime: '9:00 AM', reqDate: '19 Nov 2026', waiting: '—', waitTone: 'plain', pg: 'SNIM', pgDesc: 'Service and indirect material', status: 'Processed', rfq: 'RFQ-1036', plant: 'All Plants', requester: 'Faruk Hossain' },
    { uid: '10004465-10', prNo: '10004465', itemNo: 'Item 10', title: 'Seasonal cocoa powder trial', code: '100291', category: 'Cocoa', totalNum: 820000, total: 'BDT 8,20,000', qty: '1,600 KG', expDelivery: '09 Dec 2026', dueNote: 'Canceled', reqTime: '5:05 PM', reqDate: '28 Nov 2026', waiting: '—', waitTone: 'plain', pg: 'RM', pgDesc: 'Raw Material', status: 'Cancelled', rfq: 'RFQ-1038', plant: 'Chattogram Food Plant (P200)', requester: 'Asif Mahmud' }
  ],

  // Exact My approvals v2 (681:1928) — ALL times 12-hour AM/PM
  approvals: [
    { id: 'ap-1', type: 'Enlistment', accent: 'blue', title: 'Padma Flavour House', ref: 'EN-32 • Flavours Onboarding', initiatedBy: 'Farhana Rahman', role: 'Vendor Onboarding', email: 'farhana.rahman@avl.com', remarkTitle: 'Food safety & Halal docs verified', remarkSub: 'Ready for enlistment sign-off', remarkTone: 'muted', since: '8 Dec 2026, 4:00 PM', mode: 'review', route: 'vendors' },
    { id: 'ap-2', type: 'Foreclose', accent: 'amber', title: 'Sugar and food-grade CO2', ref: 'RFQ-1040 • Early Bid Closing', initiatedBy: 'Rafi Zaman', role: 'Buyer', email: 'rafi.zaman@avl.com', remarkTitle: 'Firm 90-day rate quoted', remarkSub: 'Closing early avoids spot surge', remarkTone: 'amber', since: '10 Dec 2026, 9:10 AM', mode: 'decide' },
    { id: 'ap-3', type: 'Prep', accent: 'purple', title: 'Palm olein, reverse auction', ref: 'RFQ-1042 • Preponed to 12 Dec', initiatedBy: 'Tanvir Ahmed', role: 'GM Supply Chain', email: 'tanvir.ahmed@avl.com', remarkTitle: 'Plant P200 buffer low', remarkSub: 'Moving auction forward by 3 days', remarkTone: 'purple', since: '9 Dec 2026, 2:20 PM', mode: 'decide' },
    { id: 'ap-4', type: 'Commercial', accent: 'green', title: 'Sugar, edible oil and food ingredient', ref: 'RFQ-1037 • Line 1 • Stage 1', initiatedBy: 'Rehana Akter', role: 'Head of Finance', email: 'rehana.akter@avl.com', remarkTitle: '70/30 split within approved budget', remarkSub: 'L1 commercial comparison attached', remarkTone: 'muted', since: '7 Dec 2026, 9:30 AM', mode: 'review', route: 'eval-comm-sheet' }
  ],

  // Exact All RFQs (444:398) — 11 rows
  rfqs: [
    { code: 'RFQ-1047', title: 'Untitled', pg: 'RM', pgDesc: 'Raw Material', category: 'Raw materials', method: 'Sealed quotation', floating: '—', deadline: '—', deadlineNote: '', opened: '—', fromPr: 'Yes', status: 'Draft', lineStatus: '—', lines: '—' },
    { code: 'RFQ-1046', title: 'Food-grade lubricant, H1, VG 68', pg: 'RM', pgDesc: 'Raw Material', category: 'Lubricants', method: 'Sealed quotation', floating: '—', deadline: '—', deadlineNote: '', opened: '—', fromPr: 'No', status: 'Draft', lineStatus: '—', lines: 1 },
    { code: 'RFQ-1045', title: 'Food-grade lubricant, H1, VG 68 and 1 more', pg: 'SNIM', pgDesc: 'Service and indirect material', category: 'Lubricants', method: 'Sealed quotation', floating: '—', deadline: '—', deadlineNote: '', opened: '—', fromPr: 'Yes', status: 'Draft', lineStatus: '—', lines: 2 },
    { code: 'RFQ-1044', title: 'Oils and concentrates for January', pg: 'RM', pgDesc: 'Raw Material', category: 'Oils and fats', method: 'Sealed quotation', floating: '—', deadline: '—', deadlineNote: '', opened: '—', fromPr: 'Yes', status: 'Draft', lineStatus: '—', lines: 2 },
    { code: 'RFQ-1042', title: 'Palm olein, reverse auction', pg: 'RM', pgDesc: 'Raw Material', category: 'Oils and fats', method: 'Bidding', floating: '8 Dec 2026', deadline: '14 Dec 2026', deadlineNote: 'passed yesterday', opened: '—', fromPr: 'Yes', status: 'Bidding', lineStatus: '—', lines: 1 },
    { code: 'RFQ-1041', title: 'CIP caustic soda', pg: 'SNIM', pgDesc: 'Service and indirect material', category: 'Facility services', method: 'Sealed quotation', floating: '1 Dec 2026', deadline: '8 Dec 2026', deadlineNote: 'passed 7 days ago', opened: '—', fromPr: 'Yes', status: 'In Progress', lineStatus: '—', lines: 1 },
    { code: 'RFQ-1040', title: 'Sugar and food-grade CO2', pg: 'RM', pgDesc: 'Raw Material', category: 'Sweeteners', method: 'Sealed quotation', floating: '4 Dec 2026', deadline: '12 Dec 2026', deadlineNote: 'passed 3 days ago', opened: '—', fromPr: 'Yes', status: 'In Progress', lineStatus: '—', lines: 2 },
    { code: 'RFQ-1039', title: 'Milk powder, annual contract', pg: 'RM', pgDesc: 'Raw Material', category: 'Dairy', method: 'Sealed quotation', floating: '19 Nov 2026', deadline: '3 Dec 2026', deadlineNote: '', opened: '5 Dec 2026', fromPr: 'No', status: 'Open', lineStatus: 'Technical approval in progress', lines: 1 },
    { code: 'RFQ-1038', title: 'Cocoa powder', pg: 'RM', pgDesc: 'Raw Material', category: 'Cocoa', method: 'Sealed quotation', floating: '28 Nov 2026', deadline: '9 Dec 2026', deadlineNote: '', opened: '—', fromPr: 'Yes', status: 'Canceled', lineStatus: '—', lines: 1 },
    { code: 'RFQ-1037', title: 'Sugar, edible oil and food ingredient', pg: 'RM', pgDesc: 'Raw Material', category: 'Sweeteners', method: 'Bidding', floating: '22 Nov 2026', deadline: '1 Dec 2026', deadlineNote: '', opened: '2 Dec 2026', fromPr: 'Yes', status: 'Open', lineStatus: 'Commercial approval in progress · Technical approved · Commercial approved', lines: 3 },
    { code: 'RFQ-1036', title: 'Safety shoes and hairnets', pg: 'SNIM', pgDesc: 'Service and indirect material', category: 'Facility services', method: 'Sealed quotation', floating: '20 Nov 2026', deadline: '28 Nov 2026', deadlineNote: '', opened: '29 Nov 2026', fromPr: 'Yes', status: 'Open', lineStatus: 'Processed', lines: 1 }
  ],

  // Technical & Commercial Evaluation lists (681:1240, 682:2421)
  techEvaluations: [
    { rfq: 'RFQ-1039', title: 'Milk powder, annual contract', sub: 'Submitted by QA & Food Safety Lab', category: 'RM · Dairy Ingredients', bidders: '4 Vendor Bids Evaluated', date: '17 Dec 2026', time: '2:05 PM · Stage 1/2', creator: 'Sadia Karim', role: 'QA Lead', initials: 'SK', status: 'In Approval', action: 'Review Matrix ›' },
    { rfq: 'RFQ-1037', title: 'Sugar, edible oil and food ingredient', sub: 'Signed off by Head of Quality Assurance', category: 'RM · Bulk Commodities', bidders: '5 of 5 Bids Technically Qualified', date: '15 Dec 2026', time: '11:20 AM · Completed', creator: 'Mizanur Rahman', role: 'Head of R&D', initials: 'MR', status: 'Approved', action: 'View Report' }
  ],

  commEvaluations: [
    { rfq: 'RFQ-1037', title: 'Sugar, edible oil and food ingredient', sub: '70/30 split · 5 qualified bids', category: 'RM · Bulk Commodities', l1: 'BDT 1.08 Cr · 2.4% under budget', date: '18 Dec 2026', time: '10:15 AM · Stage 1/2', creator: 'Rehana Akter', role: 'Head of Finance', initials: 'RA', status: 'In Approval', action: 'Open Sheet ›' },
    { rfq: 'RFQ-1042', title: 'Palm olein, reverse auction', sub: 'Sealed & reverse bids finalized', category: 'RM · Oils and Fats', l1: 'BDT 74.2 L · 4.1% under budget', date: '16 Dec 2026', time: '4:45 PM · Completed', creator: 'Rafi Zaman', role: 'Buyer', initials: 'RZ', status: 'Approved', action: 'View Report' }
  ],

  // Technical Comparison Sheet v3 (773:2599)
  techSheet: {
    title: 'Milk powder, annual contract',
    subtitle: 'RFQ-1039 · Line 1 · Full cream milk powder 26% · 50,000 KG',
    vendors: [
      { name: 'Delta Agro Foods', score: '100%', detail: '105 / 105 · L1 fit', status: 'Complied', ok: true },
      { name: 'Eastern Sugar Refinery', score: '81%', detail: '85 / 105 · 4 of 5 specs', status: 'Complied', ok: true },
      { name: 'Bengal Dairy Ingredients', score: '100%', detail: '105 / 105 · 5 of 5 specs', status: 'Complied', ok: true },
      { name: 'Coastal Milk Products', score: '62%', detail: '65 / 105 · Moisture fail', status: 'Non-complied', ok: false }
    ],
    specs: [
      { sl: 1, name: 'Fat', unit: '%', type: 'NUMBER', wt: 30, req: '26–28', vals: ['26–28', '26–28', '26–28', '26–28'], ok: [true, true, true, true] },
      { sl: 2, name: 'Moisture', unit: '%', type: 'NUMBER', wt: 20, req: '≤ 4', vals: ['4', '6', '4', '6.4'], ok: [true, false, true, false] },
      { sl: 3, name: 'Solubility index', unit: 'ml', type: 'NUMBER', wt: 15, req: '≤ 1.0', vals: ['1.0', '1.0', '1.0', '1.0'], ok: [true, true, true, true] },
      { sl: 4, name: 'Total plate count', unit: 'cfu/g', type: 'NUMBER', wt: 25, req: '≤ 10,000', vals: ['10,000', '10,000', '10,000', '12,500'], ok: [true, true, true, false] }
    ],
    workflow: [
      { stage: '1. Sadia Karim · QA Lead', time: '16 Dec 2026, 11:45 AM', state: 'Active', decision: 'Recheck sent', comment: '"COA verified, moisture re-check needed"', file: 'COA_Audit.pdf', active: true },
      { stage: '2. Mizanur Rahman · Head of R&D', time: 'Pending · SLA 24h remaining', state: 'Queued', decision: 'Pending', comment: 'Waiting for Stage 1 QA sign-off', file: '', active: false },
      { stage: '3. Commercial handoff', time: '15 Dec 2026, 5:10 PM · Auto-links after sign-off', state: 'Locked', decision: 'Submitted', comment: 'Initial lab COA & spec sheet attached', file: 'Lab_Specs.zip', active: false }
    ]
  },

  // Commercial Comparison & Offer View (682:2570, 682:3762)
  commSheet: {
    title: 'Sugar, edible oil and food ingredient',
    subtitle: 'RFQ-1037 · Commercial comparison · Prices in BDT',
    vendors: [
      { key: 'delta', abbr: 'DA', name: 'Delta Agro Foods', code: '210045', lines: '3 of 3 lines · lowest on 1', total: 'BDT 1.12 crore', note: '3.6% above the lowest', rank: '#2' },
      { key: 'eastern', abbr: 'ES', name: 'Eastern Sugar Refinery', code: '210078', lines: '2 of 3 lines · lowest on 0', total: 'BDT 1.04 crore', note: 'Does not cover every line' },
      { key: 'bengal', abbr: 'BD', name: 'Bengal Dairy Ingredients', code: '210102', lines: '3 of 3 lines · lowest on 2', total: 'BDT 1.08 crore', note: 'Lowest grand total', rank: '#1', best: true },
      { key: 'hygiene', abbr: 'HC', name: 'Hygiene Chem Bangladesh', code: '210190', lines: '2 of 3 lines · lowest on 0', total: 'BDT 1.11 crore', note: 'Does not cover every line' },
      { key: 'lubetech', abbr: 'LI', name: 'Lubetech Industrial', code: '210201', lines: '2 of 3 lines · lowest on 0', total: 'BDT 37.1 lakh', note: 'Does not cover every line' }
    ],
    items: [
      {
        name: '1. Refined sugar, ICUMSA 45',
        meta: 'RFQ-1037/1 · 100231 · 25,000 KG',
        sub: 'PR rate 128.00 · Last 128.00 · Budget 3,392,000.00',
        comment: 'Rehana Akter: Split 70/30 keeps supply safe and stays inside budget.',
        cells: [
          { unit: 128.68, total: 3217000, diff: '+0.5% vs PR rate', diffTone: 'red', split: '30% · 7,500 KG', offer1: 130.64, offer2: 128.68, winner: 'Winner' },
          { unit: 126.40, total: 3160000, diff: '-1.2% vs PR rate', diffTone: 'green', split: '70% · 17,500 KG', offer1: 126.40, winner: 'Winner' },
          { unit: 125.43, total: 3135750, diff: '-2.0% vs PR rate', diffTone: 'green', l1: true, offer1: 125.43 },
          { unit: 135.64, total: 3391000, diff: '+6.0% vs PR rate', diffTone: 'red', offer1: 137.71, offer2: 135.64 },
          { unit: 128.45, total: 3211250, diff: '+0.4% vs PR rate', diffTone: 'red', offer1: 130.41, offer2: 128.45 }
        ]
      },
      {
        name: '2. Palm olein, RBD',
        meta: 'RFQ-1037/2 · 100402 · 45,000 L',
        sub: 'PR rate 175.00 · Last 176.00 · Budget 8,347,500.00',
        comment: '—',
        cells: [
          { unit: 166.60, total: 7497000, diff: '-4.8% vs PR rate', diffTone: 'green', offer1: 166.60 },
          { unit: 160.81, total: 7236450, diff: '-8.1% vs PR rate', diffTone: 'green', offer1: 160.81 },
          { unit: 159.48, total: 7176600, diff: '-8.9% vs PR rate', diffTone: 'green', l1: true, split: '100% · 45,000 L', offer1: 159.48, winner: 'Winner' },
          { unit: 172.16, total: 7747002, diff: '-1.6% vs PR rate', diffTone: 'green', offer1: 168.78 },
          { failed: true }
        ]
      },
      {
        name: '3. Natural vanilla flavour',
        meta: 'RFQ-1037/3 · 100517 · 200 KG',
        sub: 'PR rate 2,380.00 · Last 2,400.00 · Budget 504,560.00',
        comment: '—',
        cells: [
          { unit: 2327.07, total: 465414, diff: '-2.2% vs PR rate', diffTone: 'green', l1: true, split: '100% · 200 KG', offer1: 2327.07, winner: 'Winner' },
          { failed: true },
          { unit: 2397.66, total: 479532, diff: '+0.7% vs PR rate', diffTone: 'red', offer1: 2434.17, offer2: 2397.66 },
          { failed: true },
          { unit: 2488.80, total: 497760, diff: '+4.6% vs PR rate', diffTone: 'red', offer1: 2526.70, offer2: 2488.80 }
        ]
      }
    ],
    totals: [11179414, 10396450, 10791882, 11138002, 3709010],
    charges: [12000, 18500, 15000, 0, 0],
    grands: [11191414, 10414950, 10806882, 11138002, 3709010],
    comments: [
      { by: 'Rehana Akter', date: '8 Dec 2026, 4:20 PM', decision: 'Approved', text: 'Split 70/30 keeps supply safe and stays inside budget.' }
    ]
  },

  // Award to ERP (381:1734)
  awards: [
    { rfq: 'RFQ-1037', line: 'line 3', pg: 'RM', pgDesc: 'Raw Material', item: 'Natural vanilla flavour', code: '100428 · Food Ingredients', qty: '200 KG', winner: 'Delta Agro Foods', alloc: '100%', value: 'BDT 4,65,414', erpRfq: '—', status: 'Commercial approved', state: 'ready' },
    { rfq: 'RFQ-1036', line: 'line 1', pg: 'SNIM', pgDesc: 'Service and indirect material', item: 'Safety shoes and hairnets', code: '400308 · PPE & Safety', qty: '4,000 SET', winner: 'SafeGuard Facility Services', alloc: '100%', value: 'BDT 57,12,000', erpRfq: '4500012870', status: 'Posted to ERP', state: 'processed' }
  ],

  // Vendors v2 (681:2073)
  vendorRequests: [
    { id: 'EN-32', time: '4 Dec 2026, 10:30 AM', name: 'Padma Flavour House', email: 'enlist@padmaflavour.example', group: 'Flavours', level: '1/2', erp: '—', status: 'In approval' },
    { id: 'EN-31', time: '5 Dec 2026, 12:00 PM', name: 'Lumen Ingredients', email: 'bids@lumeningredients.example', group: 'Sweeteners', level: '—', erp: '—', status: 'Invited' }
  ],

  // POs and invoices (381:1914)
  orders: [
    { po: '4500012871', type: 'Standard PO', date: '8 Dec 2026', vendor: 'Hygiene Chem Bangladesh', vmeta: 'V-10042 · Approved Supplier', rfq: 'RFQ-1036', qty: '1,600', value: 'BDT 23,04,000', grn: '5000081400', status: 'GR posted' },
    { po: '4500012870', type: 'Standard PO', date: '8 Dec 2026', vendor: 'SafeGuard Facility Services', vmeta: 'V-10089 · Approved Supplier', rfq: 'RFQ-1036', qty: '2,400', value: 'BDT 34,08,000', grn: '5000081234', status: 'GR posted' }
  ],
  invoices: [
    { inv: 'INV-2026-901', po: '4500012871', vendor: 'Hygiene Chem Bangladesh', date: '9 Dec 2026', amount: 'BDT 23,04,000', match: '3-Way Matched', status: 'Ready for Payment' }
  ],

  // Complaints (381:2503) & Samples (381:2676)
  complaints: [
    { ref: 'CM-101', po: 'PO-4500012870', vendor: 'SafeGuard Facility Services', vmeta: 'V-10089 · PPE & Safety', subject: 'Shoe soles separating, lot 44', sub: 'Batch #44 · Quality Non-Conformance Report', last: '7 Dec 2026, 10:00 AM', status: 'Open' }
  ],
  samples: [
    { id: 'SR-2041', size: '500 g Lab Sample', item: 'Low-calorie sweetener blend', code: '100238 · Sweeteners', vendor: 'Eastern Sugar Refinery', vmeta: 'V-10014 · Qualified Vendor', due: '20 Dec 2026', dueNote: 'in 10 days', msgs: 0, status: 'Sample requested', action: 'View Details ›' },
    { id: 'SR-2042', size: '1 kg Trial Batch', item: 'Plant-based creamer', code: '100249 · Dairy & Alternatives', vendor: 'Bengal Dairy Ingredients', vmeta: 'V-10067 · Qualified Vendor', due: '15 Dec 2026', dueNote: 'in 5 days', msgs: 1, status: 'Under evaluation', action: 'Log Result ›' }
  ],

  // Specifications (552:20656)
  specs: {
    tech: [
      { code: 'TS-01', name: 'Fat Content', unit: '%', type: 'NUMBER', rule: '26–28%', weight: '30', groups: 'Dairy' },
      { code: 'TS-02', name: 'Moisture', unit: '%', type: 'NUMBER', rule: '≤ 4.0%', weight: '20', groups: 'Dairy, Sweeteners' },
      { code: 'TS-03', name: 'Solubility Index', unit: 'ml', type: 'NUMBER', rule: '≤ 1.0 ml', weight: '15', groups: 'Dairy' },
      { code: 'TS-04', name: 'Total Plate Count', unit: 'cfu/g', type: 'NUMBER', rule: '≤ 10,000', weight: '25', groups: 'All Raw Materials' }
    ],
    comm: [
      { code: 'CS-01', name: 'Payment Terms', unit: 'Days', type: 'SELECT', rule: '30 / 45 / 60 days credit', weight: 'Mandatory', groups: 'All Categories' },
      { code: 'CS-02', name: 'Incoterms', unit: 'Code', type: 'SELECT', rule: 'DDP Plant / EXW / CIF', weight: 'Mandatory', groups: 'All Categories' },
      { code: 'CS-03', name: 'Price Validity', unit: 'Days', type: 'NUMBER', rule: '≥ 90 days firm', weight: 'Standard', groups: 'Raw Material' }
    ],
    cost: [
      { code: 'CB-01', name: 'Ex-Factory Base Price', unit: 'BDT', type: 'CURRENCY', rule: 'Required', weight: 'Core', groups: 'All Categories' },
      { code: 'CB-02', name: 'Freight & Handling', unit: 'BDT', type: 'CURRENCY', rule: 'Per MT / L', weight: 'Logistics', groups: 'Bulk Liquids & Sugar' },
      { code: 'CB-03', name: 'Packaging & VAT/AIT', unit: '%', type: 'PERCENT', rule: 'Statutory tax break', weight: 'Tax', groups: 'All Categories' }
    ],
    mappings: [
      { group: 'Dairy', items: '100245, 100249', specsCount: '4 specs mapped', updated: '12 Dec 2026, 11:20 AM' },
      { group: 'Sweeteners', items: '100231, 100238', specsCount: '3 specs mapped', updated: '10 Dec 2026, 4:05 PM' },
      { group: 'Oils and fats', items: '100402, 100403', specsCount: '5 specs mapped', updated: '09 Dec 2026, 9:40 AM' }
    ]
  },

  // Setup (552:16968) — ALL times 12-hour AM/PM
  setup: {
    syncRuns: [
      { stream: 'Purchase Requisitions (PR)', lastRun: 'Today, 3:32 PM', records: '46', result: 'Partly', note: '2 skipped: category not set' },
      { stream: 'Material Master (Items)', lastRun: 'Today, 3:32 PM', records: '1,284', result: 'OK', note: 'All active SKUs synced' },
      { stream: 'Plants & Storage Locations', lastRun: 'Today, 3:30 PM', records: '6', result: 'OK', note: 'P100–P205 healthy' },
      { stream: 'Purchase Groups', lastRun: 'Today, 3:28 PM', records: '4', result: 'OK', note: 'RM, SNIM, BNDM, CAPEX' },
      { stream: 'Currencies & FX Rates', lastRun: 'Today, 3:25 PM', records: '4', result: 'OK', note: 'BDT, USD, EUR, CNY' },
      { stream: 'PO Status Feed', lastRun: 'Today, 3:20 PM', records: '13', result: 'OK', note: '2 GR posted today' },
      { stream: 'Vendor Master', lastRun: 'Today, 3:18 PM', records: '318', result: 'OK', note: '9 active onboarding links' }
    ],
    items: [
      { code: '100231', name: 'Refined sugar, ICUMSA 45', group: 'Sweeteners', uom: 'KG', plant: 'P100' },
      { code: '100245', name: 'Full cream milk powder 26%', group: 'Dairy', uom: 'KG', plant: 'P110' },
      { code: '100403', name: 'Palm olein, RBD', group: 'Oils and fats', uom: 'L', plant: 'P200' },
      { code: '100503', name: 'Food-grade CO2', group: 'Gases', uom: 'KG', plant: 'P100' },
      { code: '400105', name: 'Food-grade lubricant, H1, VG 68', group: 'Lubricants', uom: 'L', plant: 'P100' }
    ],
    plants: [
      { code: 'P100', name: 'Gazipur Refinery Plant', city: 'Gazipur', gates: 'Gate A, Gate B (Bulk Bay)' },
      { code: 'P110', name: 'Sirajganj Dairy Plant', city: 'Sirajganj', gates: 'Main Receiving Dock' },
      { code: 'P200', name: 'Chattogram Food Plant', city: 'Chattogram', gates: 'Port Intake Gate 2' }
    ],
    purchaseGroups: [
      { code: 'RM', name: 'Raw Material', buyer: 'Rafi Zaman', limit: 'BDT 5.0 Cr' },
      { code: 'BNDM', name: 'Service and indirect material', buyer: 'Faruk Hossain', limit: 'BDT 2.0 Cr' },
      { code: 'SNIM', name: 'PPE & Indirect Safety', buyer: 'Sadia Afrin', limit: 'BDT 1.0 Cr' }
    ],
    currencies: [
      { code: 'BDT', name: 'Bangladeshi Taka', rate: '1.0000', updated: 'Today, 8:30 AM' },
      { code: 'USD', name: 'US Dollar', rate: '119.5000', updated: 'Today, 8:30 AM' },
      { code: 'EUR', name: 'Euro', rate: '126.8000', updated: 'Today, 8:30 AM' },
      { code: 'CNY', name: 'Chinese Yuan', rate: '16.4500', updated: 'Today, 8:30 AM' }
    ],
    skippedItems: [
      { pr: '10004581', item: 'Automated Shrink Tunnel Sensors (x6)', value: 'BDT 6,40,000', reason: 'Category not set', skippedAt: 'Today, 3:32 PM' },
      { pr: '10004582', item: 'Food-Safe Conveyor Belt Grease', value: 'BDT 2,10,000', reason: 'Category not set', skippedAt: 'Today, 3:32 PM' }
    ]
  },

  notifications: [
    { id: 'n1', title: 'Bid opening overdue for RFQ-1041', meta: 'CIP caustic soda • passed 2 days ago', unread: true },
    { id: 'n2', title: 'CS approval requested (BDT 48.0 L)', meta: 'Machinery & Chiller Spare Parts • 1h ago', unread: true },
    { id: 'n3', title: 'ERP Sync completed at 8:34 AM', meta: '6 of 7 master modules up to date', unread: false },
    { id: 'n4', title: 'New live bid placed in RFQ-1042', meta: 'Palm olein, reverse auction • 18m ago', unread: true },
    { id: 'n5', title: 'Padma Flavour House uploaded Halal cert', meta: 'EN-32 • 10:30 AM', unread: true },
    { id: 'n6', title: 'GR 5000081400 posted for PO 4500012871', meta: 'Hygiene Chem Bangladesh • 9:45 AM', unread: true },
    { id: 'n7', title: 'Sample SR-2042 ready for lab review', meta: 'Plant-based creamer • 8:50 AM', unread: true }
  ]
};
