// LocalStorage Database helper for Robotics Club

const generateMockMembers = () => {
  const mainMembers = [
    { id: 'm1', name: 'Arjun K.', role: 'President', year: '4th yr', status: 'Active', isAdmin: true, email: 'arjun.k@robotics.edu' },
    { id: 'm2', name: 'Priya Sharma', role: 'Mech lead', year: '3rd yr', status: 'Active', isAdmin: false, email: 'priya.sharma@robotics.edu' },
    { id: 'm3', name: 'Rahul Verma', role: 'Firmware', year: '2nd yr', status: 'Active', isAdmin: false, email: 'rahul.verma@robotics.edu' },
    { id: 'm4', name: 'Aditi Rao', role: 'Electronics', year: '4th yr', status: 'Active', isAdmin: false, email: 'aditi.rao@robotics.edu' },
    { id: 'm5', name: 'Karan Patel', role: 'CAD', year: '1st yr', status: 'Inactive', isAdmin: false, email: 'karan.patel@robotics.edu' },
    { id: 'm6', name: 'Meera Iyer', role: 'Outreach', year: '3rd yr', status: 'Active', isAdmin: false, email: 'meera.iyer@robotics.edu' },
    { id: 'm7', name: 'Devansh Joshi', role: 'Treasurer', year: '4th yr', status: 'Active', isAdmin: false, email: 'devansh.joshi@robotics.edu' }
  ];

  const generatedNames = [
    'Aarav Mehta', 'Ananya Roy', 'Ishaan Gupta', 'Diya Sen', 'Kabir Bose', 'Sanya Malhotra', 
    'Rohan Das', 'Tara Sharma', 'Vivaan Kapoor', 'Kiara Singhal', 'Aditya Verma', 'Meera Nair',
    'Arnav Joshi', 'Riya Patel', 'Sai Reddy', 'Nisha Krishnan', 'Dev Kumar', 'Pooja Hegde', 
    'Karan Johar', 'Neha Kakkar', 'Sid Malhotra', 'Alia Bhatt', 'Varun Dhawan', 'Shraddha Kapoor',
    'Ranbir Kapoor', 'Katrina Kaif', 'Vicky Kaushal', 'Deepika Padukone', 'Ranveer Singh', 'Priyanka Chopra',
    'Vikram Seth', 'Aditi Govitrikar'
  ];

  const generatedMembers = generatedNames.map((name, i) => ({
    id: `m_gen_${i}`,
    name,
    role: ['Robotics Design', 'Chassis Team', 'Control Systems', 'Software Dev', 'Sensors specialist'][i % 5],
    year: ['1st yr', '2nd yr', '3rd yr', '4th yr'][i % 4],
    status: 'Active',
    isAdmin: false,
    email: `${name.toLowerCase().replace(' ', '.')}@robotics.edu`
  }));

  return [...mainMembers, ...generatedMembers];
};

const DEFAULT_MEMBERS = generateMockMembers();

const DEFAULT_PENDING_APPROVALS = [
  { id: 'p1', name: 'Ananya Gupta', role: 'Firmware', year: '1st yr', email: 'ananya.gupta@robotics.edu' },
  { id: 'p2', name: 'Saurabh Nair', role: 'Mechanical', year: '2nd yr', email: 'saurabh.nair@robotics.edu' },
  { id: 'p3', name: 'Kabir Mehta', role: 'Electronics', year: '3rd yr', email: 'kabir.mehta@robotics.edu' },
  { id: 'p4', name: 'Isha Patel', role: 'Software', year: '1st yr', email: 'isha.patel@robotics.edu' },
  { id: 'p5', name: 'Rohan Sharma', role: 'CAD Design', year: '2nd yr', email: 'rohan.sharma@robotics.edu' }
];

const DEFAULT_INVENTORY = [
  { id: 'i1', name: 'Arduino Uno R3', sku: 'MCU-001', category: 'MCU', shelf: 'Shelf A-2', total: 12, issued: 4, price: 720 },
  { id: 'i2', name: 'Raspberry Pi 4 (4GB)', sku: 'MCU-007', category: 'MCU', shelf: 'Shelf A-3', total: 5, issued: 3, price: 4800 },
  { id: 'i3', name: 'Servo MG996R', sku: 'ACT-022', category: 'Actuator', shelf: 'Shelf B-1', total: 18, issued: 6, price: 310 },
  { id: 'i4', name: 'Stepper NEMA 17', sku: 'ACT-031', category: 'Actuator', shelf: 'Shelf B-2', total: 6, issued: 2, price: 540 },
  { id: 'i5', name: 'LiPo 3S 2200mAh', sku: 'PWR-014', category: 'Power', shelf: 'Shelf C-1', total: 8, issued: 2, price: 1450 },
  { id: 'i6', name: 'Buck converter 5A', sku: 'PWR-018', category: 'Power', shelf: 'Shelf C-2', total: 14, issued: 3, price: 180 },
  { id: 'i7', name: 'Ultrasonic HC-SR04', sku: 'SEN-003', category: 'Sensor', shelf: 'Shelf D-1', total: 17, issued: 0, price: 120 },
  { id: 'i8', name: 'MPU-6050 IMU', sku: 'SEN-011', category: 'Sensor', shelf: 'Shelf D-2', total: 9, issued: 2, price: 210 },
  { id: 'i9', name: 'Jumper wires', sku: 'CAB-004', category: 'Cable', shelf: 'Shelf E-1', total: 100, issued: 40, price: 80 },
  { id: 'i10', name: 'Soldering station', sku: 'TOL-001', category: 'Tool', shelf: 'Shelf F-1', total: 4, issued: 1, price: 2200 }
];

const DEFAULT_ISSUED_ITEMS = [
  { id: 'is1', memberName: 'Priya Sharma', itemId: 'i3', itemName: 'Servo MG996R', qty: 2, dateIssued: '2026-06-21', dateDue: '2026-06-28', status: 'On time' },
  { id: 'is2', memberName: 'Rahul Verma', itemId: 'i1', itemName: 'Arduino Uno R3', qty: 1, dateIssued: '2026-06-18', dateDue: '2026-06-25', status: 'Overdue' },
  { id: 'is3', memberName: 'Aditi Rao', itemId: 'i5', itemName: 'LiPo 3S 2200mAh', qty: 1, dateIssued: '2026-06-23', dateDue: '2026-06-30', status: 'On time' },
  { id: 'is4', memberName: 'Karan Patel', itemId: 'i2', itemName: 'Raspberry Pi 4 (4GB)', qty: 1, dateIssued: '2026-06-10', dateDue: '2026-06-20', status: 'Overdue' },
  { id: 'is5', memberName: 'Aarav Mehta', itemId: 'i4', itemName: 'Stepper NEMA 17', qty: 1, dateIssued: '2026-06-12', dateDue: '2026-06-22', status: 'Overdue' },
  { id: 'is6', memberName: 'Meera Iyer', itemId: 'i9', itemName: 'Jumper wires', qty: 17, dateIssued: '2026-06-24', dateDue: '2026-07-01', status: 'On time' },
  { id: 'is7', memberName: 'Build Team A', itemId: 'i10', itemName: 'Soldering station', qty: 1, dateIssued: '2026-06-22', dateDue: '', status: 'Long term' }
];

const DEFAULT_EVENTS = [
  { id: 'e1', name: 'Line-follower workshop', date: '2026-06-28', location: 'Lab 204', rsvps: 14, status: 'Open' },
  { id: 'e2', name: 'Sponsor demo — Bosch', date: '2026-07-02', location: 'Auditorium', rsvps: 8, status: 'Invite-only' },
  { id: 'e3', name: 'Inter-college scrimmage', date: '2026-07-09', location: 'IIT Bombay', rsvps: 22, status: 'Travel' },
  { id: 'e4', name: 'PCB design clinic', date: '2026-07-16', location: 'Lab 110', rsvps: 6, status: 'Draft' },
  { id: 'e5', name: 'Open house', date: '2026-07-23', location: 'Quad', rsvps: 0, status: 'Planning' }
];

// Finance transactions matching the second set of mockups exactly
const DEFAULT_TRANSACTIONS = [
  { id: 't1', desc: 'Sponsorship — Edge Co.', type: 'Income', category: 'Sponsorship', amount: 5000, date: '2026-06-23', loggedBy: 'Devansh Joshi' },
  { id: 't2', desc: 'Servo MG996R ×6', type: 'Expense', category: 'Inventory', amount: 1860, date: '2026-06-21', loggedBy: 'Devansh Joshi' },
  { id: 't3', desc: 'Workshop registrations', type: 'Income', category: 'Registration', amount: 1400, date: '2026-06-18', loggedBy: 'Arjun K.' },
  { id: 't4', desc: 'PCB fabrication', type: 'Expense', category: 'Inventory', amount: 3200, date: '2026-06-14', loggedBy: 'Devansh Joshi' },
  { id: 't5', desc: 'Travel — IITB scrimmage', type: 'Expense', category: 'Events', amount: 2400, date: '2026-06-11', loggedBy: 'Devansh Joshi' },
  { id: 't6', desc: 'College grant — Q2', type: 'Income', category: 'Sponsorship', amount: 12000, date: '2026-06-05', loggedBy: 'Arjun K.' },
  { id: 't7', desc: 'Opening Balance Offset', type: 'Income', category: 'Sponsorship', amount: 31240, date: '2026-05-01', loggedBy: 'Arjun K.' }
  // Income: 5000 + 1400 + 12000 = 18400 (This Quarter)
  // Spend: 1860 + 3200 + 2400 = 7460 (This Quarter)
  // Balance: 31240 + 18400 - 7460 = 42180!
];

const DEFAULT_ACTIVITIES = [
  { id: 'a1', desc: 'Priya issued — Servo MG996R', type: 'out', badgeText: 'Out', time: '21 Jun' },
  { id: 'a2', desc: 'Sponsorship — Edge Co.', type: 'funds', badgeText: '+₹5,000', time: '23 Jun' },
  { id: 'a3', desc: 'Build-a-bot 2026 certs', type: 'sent', badgeText: '42 sent', time: '23 Jun' }
];

// Google Forms database mockups
const DEFAULT_FORMS = [
  { id: 'f1', name: 'Build-a-bot 2026', code: 'F-014', link: 'forms.gle/bab2026', responses: 142, status: 'Open' },
  { id: 'f2', name: 'Line-follower workshop', code: 'F-013', link: 'forms.gle/lfw-rsvp', responses: 38, status: 'Open' },
  { id: 'f3', name: 'Sponsor feedback', code: 'F-012', link: 'forms.gle/bosch-feedback', responses: 6, status: 'Open' },
  { id: 'f4', name: "Freshers' registration", code: 'F-011', link: 'forms.gle/freshers26', responses: 235, status: 'Open' }
];

const DEFAULT_LIVE_RESPONSES = [
  { id: 'r1', name: 'Ananya Gupta', email: 'ananya@robotics.edu', formName: 'Build-a-bot 2026', time: '12 min ago' },
  { id: 'r2', name: 'Saurabh Nair', email: 'saurabh@robotics.edu', formName: 'Build-a-bot 2026', time: '31 min ago' },
  { id: 'r3', name: 'Tanvi Desai', email: 'tanvi@robotics.edu', formName: 'Line-follower workshop', time: '1 hr ago' }
];

// Broadcast Sends History
const DEFAULT_BROADCAST_SENDS = [
  { id: 'bs1', subject: 'Quarterly recap', audience: 'All active members', sentTime: '2d ago', count: 138 },
  { id: 'bs2', subject: 'Sponsor thank-you', audience: 'Sponsors & partners', sentTime: '1w ago', count: 7 },
  { id: 'bs3', subject: 'Open house RSVP', audience: 'Alumni & members', sentTime: '3w ago', count: 211 }
];

// Certificate batches
const DEFAULT_CERTIFICATE_BATCHES = [
  { id: 'cb1', name: 'Build-a-bot 2026 · participation', count: 42, status: 'Queued' },
  { id: 'cb2', name: 'Robotron 25 · winners', count: 6, status: 'Delivered' }
];

const DEFAULT_CREDENTIALS = {
  'arjun.k@robotics.edu': { password: 'admin', isAdmin: true, memberId: 'm1' }
};

// Initialize DB helper
const getStorageItem = (key, defaultValue) => {
  const item = localStorage.getItem(`robotics_${key}`);
  if (!item) {
    localStorage.setItem(`robotics_${key}`, JSON.stringify(defaultValue));
    return defaultValue;
  }
  try {
    return JSON.parse(item);
  } catch (e) {
    return defaultValue;
  }
};

const setStorageItem = (key, value) => {
  localStorage.setItem(`robotics_${key}`, JSON.stringify(value));
};

export const db = {
  // Members
  getMembers: () => getStorageItem('members', DEFAULT_MEMBERS),
  setMembers: (members) => setStorageItem('members', members),
  
  getPendingApprovals: () => getStorageItem('pending', DEFAULT_PENDING_APPROVALS),
  setPendingApprovals: (pending) => setStorageItem('pending', pending),
  
  approveMember: (pendingId) => {
    const pending = db.getPendingApprovals();
    const members = db.getMembers();
    const person = pending.find(p => p.id === pendingId);
    
    if (person) {
      const newMember = {
        id: `m_${Date.now()}`,
        name: person.name,
        role: person.role,
        year: person.year,
        status: 'Active',
        isAdmin: false,
        email: person.email
      };
      members.push(newMember);
      db.setMembers(members);
      
      const updatedPending = pending.filter(p => p.id !== pendingId);
      db.setPendingApprovals(updatedPending);
      
      const creds = db.getCredentials();
      const currentPassword = creds[person.email.toLowerCase()]?.password || 'password123';
      creds[person.email.toLowerCase()] = { password: currentPassword, isAdmin: false, memberId: newMember.id };
      db.setCredentials(creds);
      
      db.logActivity(`Approved new member: ${person.name}`, 'in', 'Approved');
      return newMember;
    }
    return null;
  },
  
  declineMember: (pendingId) => {
    const pending = db.getPendingApprovals();
    const person = pending.find(p => p.id === pendingId);
    if (person) {
      const updatedPending = pending.filter(p => p.id !== pendingId);
      db.setPendingApprovals(updatedPending);
      db.logActivity(`Declined member request: ${person.name}`, 'out', 'Declined');
    }
  },
  
  // Credentials
  getCredentials: () => getStorageItem('credentials', DEFAULT_CREDENTIALS),
  setCredentials: (credentials) => setStorageItem('credentials', credentials),
  
  updateCredentials: (oldEmail, newEmail, newPassword) => {
    const creds = db.getCredentials();
    const members = db.getMembers();
    
    const oldEmailLower = oldEmail.toLowerCase();
    const newEmailLower = newEmail.toLowerCase();
    
    if (newEmailLower !== oldEmailLower && creds[newEmailLower]) {
      return { success: false, message: 'New email address is already registered.' };
    }
    
    const userCred = creds[oldEmailLower];
    if (!userCred) return { success: false, message: 'User credentials not found.' };
    
    delete creds[oldEmailLower];
    creds[newEmailLower] = {
      password: newPassword,
      isAdmin: userCred.isAdmin,
      memberId: userCred.memberId
    };
    db.setCredentials(creds);
    
    const updatedMembers = members.map(m => {
      if (m.id === userCred.memberId) {
        return { ...m, email: newEmail };
      }
      return m;
    });
    db.setMembers(updatedMembers);
    
    const updatedUser = updatedMembers.find(m => m.id === userCred.memberId);
    localStorage.setItem('robotics_active_user', JSON.stringify(updatedUser));
    
    db.logActivity(`Credentials updated for ${updatedUser.name}`, 'funds', 'Settings');
    return { success: true, user: updatedUser };
  },
  
  registerUser: (name, email, role, year, password) => {
    const pending = db.getPendingApprovals();
    const creds = db.getCredentials();
    
    const members = db.getMembers();
    if (members.some(m => m.email.toLowerCase() === email.toLowerCase()) || 
        pending.some(p => p.email.toLowerCase() === email.toLowerCase())) {
      return { success: false, message: 'Email already registered.' };
    }
    
    const newPending = {
      id: `p_${Date.now()}`,
      name,
      role,
      year,
      email
    };
    
    pending.push(newPending);
    db.setPendingApprovals(pending);
    
    creds[email.toLowerCase()] = { password, isAdmin: false, temp: true };
    db.setCredentials(creds);
    
    return { success: true, message: 'Registration submitted! Awaiting administrator approval.' };
  },

  loginUser: (email, password) => {
    const creds = db.getCredentials();
    const emailLower = email.toLowerCase();
    
    if (creds[emailLower] && creds[emailLower].password === password) {
      if (creds[emailLower].temp) {
        return { success: false, message: 'Your account is pending administrator approval.' };
      }
      
      const members = db.getMembers();
      const member = members.find(m => m.id === creds[emailLower].memberId);
      
      if (!member) {
        return { success: false, message: 'Member profile not found.' };
      }
      
      if (member.status === 'Inactive') {
        return { success: false, message: 'Your account is currently set to Inactive. Please contact the administrator.' };
      }
      
      return { success: true, user: member };
    }
    
    return { success: false, message: 'Invalid email or password.' };
  },

  // Inventory
  getInventory: () => getStorageItem('inventory', DEFAULT_INVENTORY),
  setInventory: (inventory) => setStorageItem('inventory', inventory),
  addInventoryItem: (item) => {
    const inventory = db.getInventory();
    const newItem = {
      id: `i_${Date.now()}`,
      ...item,
      issued: 0
    };
    inventory.push(newItem);
    db.setInventory(inventory);
    db.logActivity(`Added ${item.name} to inventory`, 'funds', 'New Item');
    return newItem;
  },

  // Issued Items
  getIssuedItems: () => getStorageItem('issued_items', DEFAULT_ISSUED_ITEMS),
  setIssuedItems: (items) => setStorageItem('issued_items', items),
  
  issueItem: (memberName, itemId, qty, dateDue, status = 'On time') => {
    const inventory = db.getInventory();
    const item = inventory.find(i => i.id === itemId);
    
    if (!item) return { success: false, message: 'Item not found in inventory.' };
    
    const available = item.total - item.issued;
    if (available < qty) {
      return { success: false, message: `Insufficient stock. Only ${available} available.` };
    }
    
    item.issued += parseInt(qty);
    db.setInventory(inventory);
    
    const issuedList = db.getIssuedItems();
    const newIssued = {
      id: `is_${Date.now()}`,
      memberName,
      itemId,
      itemName: item.name,
      qty: parseInt(qty),
      dateIssued: new Date().toISOString().split('T')[0],
      dateDue,
      status
    };
    
    issuedList.push(newIssued);
    db.setIssuedItems(issuedList);
    
    db.logActivity(`${memberName} issued — ${item.name} x${qty}`, 'out', 'Out');
    return { success: true, issued: newIssued };
  },
  
  returnItem: (issuedId) => {
    const issuedList = db.getIssuedItems();
    const issued = issuedList.find(is => is.id === issuedId);
    
    if (!issued) return { success: false, message: 'Record not found.' };
    
    const inventory = db.getInventory();
    const item = inventory.find(i => i.id === issued.itemId);
    if (item) {
      item.issued = Math.max(0, item.issued - issued.qty);
      db.setInventory(inventory);
    }
    
    const updatedIssued = issuedList.filter(is => is.id !== issuedId);
    db.setIssuedItems(updatedIssued);
    
    db.logActivity(`Returned ${issued.itemName} x${issued.qty} from ${issued.memberName}`, 'in', 'In');
    return { success: true };
  },

  // Events
  getEvents: () => getStorageItem('events', DEFAULT_EVENTS),
  setEvents: (events) => setStorageItem('events', events),
  addEvent: (event) => {
    const events = db.getEvents();
    const newEvent = {
      id: `e_${Date.now()}`,
      rsvps: 0,
      ...event
    };
    events.push(newEvent);
    db.setEvents(events);
    db.logActivity(`Scheduled event: ${event.name}`, 'funds', 'Scheduled');
    return newEvent;
  },

  // Finance / Transactions
  getTransactions: () => getStorageItem('transactions', DEFAULT_TRANSACTIONS),
  setTransactions: (transactions) => setStorageItem('transactions', transactions),
  
  getTreasuryStats: () => {
    const transactions = db.getTransactions();
    let balance = 0;
    let incomeThisQuarter = 0;
    let spendThisQuarter = 0;
    
    transactions.forEach(t => {
      const amt = parseFloat(t.amount);
      const isIncome = t.type === 'Income';
      
      if (isIncome) {
        balance += amt;
      } else {
        balance -= amt;
      }
      
      // Calculate Quarter stats (ignore offset opening balance from totals)
      if (t.desc !== 'Opening Balance Offset') {
        if (isIncome) {
          incomeThisQuarter += amt;
        } else {
          spendThisQuarter += amt;
        }
      }
    });
    
    return {
      balance,
      incomeThisQuarter,
      spendThisQuarter
    };
  },
  
  logTransaction: (desc, type, category, amount, date, loggedBy) => {
    const transactions = db.getTransactions();
    const newTransaction = {
      id: `t_${Date.now()}`,
      desc,
      type,
      category,
      amount: parseFloat(amount),
      date,
      loggedBy
    };
    transactions.unshift(newTransaction);
    db.setTransactions(transactions);
    
    const sign = type === 'Income' ? '+' : '-';
    db.logActivity(`${type === 'Income' ? 'Funds added' : 'Expense'}: ${desc}`, 'funds', `${sign}₹${parseFloat(amount).toLocaleString('en-IN')}`);
    
    return newTransaction;
  },

  // Recent Activity Log
  getActivities: () => getStorageItem('activities', DEFAULT_ACTIVITIES),
  setActivities: (activities) => setStorageItem('activities', activities),
  logActivity: (desc, type, badgeText) => {
    const activities = db.getActivities();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const now = new Date();
    const timeStr = `${now.getDate()} ${months[now.getMonth()]}`;
    
    const newActivity = {
      id: `a_${Date.now()}`,
      desc,
      type,
      badgeText,
      time: timeStr
    };
    
    activities.unshift(newActivity);
    if (activities.length > 15) {
      activities.pop();
    }
    db.setActivities(activities);
  },

  // Google Forms Management
  getForms: () => getStorageItem('forms', DEFAULT_FORMS),
  setForms: (forms) => setStorageItem('forms', forms),
  
  getLiveResponses: () => getStorageItem('responses', DEFAULT_LIVE_RESPONSES),
  setLiveResponses: (responses) => setStorageItem('responses', responses),
  
  connectForm: (link) => {
    const forms = db.getForms();
    
    // Parse name or code
    let formName = "New Google Form";
    if (link.includes('workshop')) formName = "Workshop Feedback RSVP";
    else if (link.includes('recruit')) formName = "Recruitment Registration Form";
    else if (link.includes('inventory')) formName = "Component Request Form";
    
    const codeNum = forms.length + 11;
    const newForm = {
      id: `f_${Date.now()}`,
      name: formName,
      code: `F-0${codeNum}`,
      link: link.replace('https://', '').replace('http://', '').substring(0, 24),
      responses: 0,
      status: 'Open'
    };
    
    forms.unshift(newForm);
    db.setForms(forms);
    
    db.logActivity(`Connected Form: ${formName}`, 'in', 'Forms');
    return newForm;
  },

  submitFormResponse: (formName, name, email) => {
    const responses = db.getLiveResponses();
    const forms = db.getForms();
    
    const newResponse = {
      id: `r_${Date.now()}`,
      name,
      email,
      formName,
      time: 'Just now'
    };
    
    responses.unshift(newResponse);
    db.setLiveResponses(responses);
    
    // Increment count
    const form = forms.find(f => f.name === formName);
    if (form) {
      form.responses += 1;
      db.setForms(forms);
    }
    
    // Auto-mirror to database: add to pending approvals or RSVPs
    const pending = db.getPendingApprovals();
    if (!pending.some(p => p.email.toLowerCase() === email.toLowerCase())) {
      pending.push({
        id: `p_${Date.now()}`,
        name,
        role: 'Form Applicant',
        year: '1st yr',
        email
      });
      db.setPendingApprovals(pending);
    }
    
    db.logActivity(`New response from ${name} via ${formName}`, 'in', 'Form Resp');
  },

  // Broadcast sends history
  getBroadcastSends: () => getStorageItem('broadcast_sends', DEFAULT_BROADCAST_SENDS),
  setBroadcastSends: (sends) => setStorageItem('broadcast_sends', sends),
  addBroadcastSend: (subject, audience, count) => {
    const sends = db.getBroadcastSends();
    const newSend = {
      id: `bs_${Date.now()}`,
      subject,
      audience,
      sentTime: 'Just now',
      count: parseInt(count)
    };
    sends.unshift(newSend);
    db.setBroadcastSends(sends);
  },

  // Certificate batches
  getCertificateBatches: () => getStorageItem('certificate_batches', DEFAULT_CERTIFICATE_BATCHES),
  setCertificateBatches: (batches) => setStorageItem('certificate_batches', batches),
  addCertificateBatch: (name, count) => {
    const batches = db.getCertificateBatches();
    const newBatch = {
      id: `cb_${Date.now()}`,
      name,
      count: parseInt(count),
      status: 'Queued'
    };
    batches.unshift(newBatch);
    db.setCertificateBatches(batches);
  },

  getApiConfig: () => getStorageItem('api_config', { resendKey: '', senderEmail: 'club@robotics.org' }),
  setApiConfig: (config) => setStorageItem('api_config', config),

  resetDatabase: () => {
    localStorage.removeItem('robotics_members');
    localStorage.removeItem('robotics_pending');
    localStorage.removeItem('robotics_inventory');
    localStorage.removeItem('robotics_issued_items');
    localStorage.removeItem('robotics_events');
    localStorage.removeItem('robotics_transactions');
    localStorage.removeItem('robotics_activities');
    localStorage.removeItem('robotics_credentials');
    localStorage.removeItem('robotics_api_config');
    localStorage.removeItem('robotics_forms');
    localStorage.removeItem('robotics_responses');
    localStorage.removeItem('robotics_broadcast_sends');
    localStorage.removeItem('robotics_certificate_batches');
    window.location.reload();
  }
};
