import type {
  Agreement,
  AppNotification,
  Conversation,
  DB,
  MaintenanceRequest,
  Payment,
  PaymentStatus,
  Property,
  Tenant,
  User,
} from "./types";

const img = (n: number) => `/images/p${n}.jpg`;
const gallery = (...n: number[]) => n.map(img);

export const DEMO = {
  owner: { email: "owner@rentiq.in", password: "owner123" },
  tenant: { email: "tenant@rentiq.in", password: "tenant123" },
};

const users: User[] = [
  {
    id: "o1",
    role: "owner",
    name: "Arjun Mehta",
    email: DEMO.owner.email,
    phone: "+91 98450 11223",
    password: DEMO.owner.password,
    address: "14, Lavelle Road, Bengaluru 560001",
    avatar: "https://i.pravatar.cc/150?img=12",
  },
  {
    id: "o2",
    role: "owner",
    name: "Kavya Reddy",
    email: "kavya@rentiq.in",
    phone: "+91 99001 45678",
    password: "owner123",
    address: "Jubilee Hills, Hyderabad",
    avatar: "https://i.pravatar.cc/150?img=47",
  },
  {
    id: "u-t1",
    role: "tenant",
    name: "Priya Sharma",
    email: DEMO.tenant.email,
    phone: "+91 90080 33445",
    password: DEMO.tenant.password,
    address: "Flat 1204, Skyline Residences, Indiranagar, Bengaluru",
    avatar: "https://i.pravatar.cc/150?img=45",
  },
];

const P = (p: Omit<Property, "createdAt"> & { createdAt?: string }): Property => ({
  createdAt: "2026-06-01T10:00:00.000Z",
  ...p,
});

const properties: Property[] = [
  P({
    id: "p1",
    ownerId: "o1",
    title: "Skyline Residences 1204",
    type: "Apartment",
    description:
      "A sun-filled 3BHK on the 12th floor with sweeping city views, a modular kitchen and a private balcony. Walking distance to Indiranagar metro, cafés and 100 Feet Road.",
    address: "Flat 1204, Skyline Residences, 12th Main, Indiranagar",
    city: "Bengaluru",
    state: "Karnataka",
    pin: "560038",
    rent: 48000,
    deposit: 200000,
    bedrooms: 3,
    bathrooms: 2,
    sqft: 1650,
    furnishing: "Semi-Furnished",
    parking: true,
    availableFrom: "2026-01-01",
    amenities: ["Lift", "Power Backup", "Gym", "Swimming Pool", "24x7 Security", "Clubhouse"],
    images: gallery(1, 4, 5),
    status: "Occupied",
    tenantId: "t1",
  }),
  P({
    id: "p2",
    ownerId: "o1",
    title: "Whitefield Garden Villa",
    type: "Villa",
    description:
      "Independent 4BHK villa with a private lawn, double-height living room and a covered car port. Located in a quiet gated community near ITPL.",
    address: "Villa 22, Prestige Greens, Whitefield",
    city: "Bengaluru",
    state: "Karnataka",
    pin: "560066",
    rent: 95000,
    deposit: 500000,
    bedrooms: 4,
    bathrooms: 4,
    sqft: 3200,
    furnishing: "Furnished",
    parking: true,
    availableFrom: "2026-02-15",
    amenities: ["Private Garden", "Power Backup", "24x7 Security", "Clubhouse", "Pet Friendly"],
    images: gallery(2, 1, 4),
    status: "Occupied",
    tenantId: "t2",
  }),
  P({
    id: "p3",
    ownerId: "o1",
    title: "Koramangala Studio Loft",
    type: "Studio",
    description:
      "Smartly designed studio for young professionals. Fully furnished with a queen bed, work desk, kitchenette and high-speed Wi-Fi.",
    address: "4th Block, 80 Feet Road, Koramangala",
    city: "Bengaluru",
    state: "Karnataka",
    pin: "560034",
    rent: 22000,
    deposit: 66000,
    bedrooms: 1,
    bathrooms: 1,
    sqft: 480,
    furnishing: "Furnished",
    parking: false,
    availableFrom: "2026-12-01",
    amenities: ["Wi-Fi", "Lift", "Power Backup", "Housekeeping"],
    images: gallery(3, 4),
    status: "Available",
    createdAt: "2026-11-10T10:00:00.000Z",
  }),
  P({
    id: "p4",
    ownerId: "o1",
    title: "Lakeview Heights 803",
    type: "Apartment",
    description:
      "2BHK overlooking Hebbal lake with large windows, wooden flooring in bedrooms and a spacious balcony.",
    address: "Tower B, Lakeview Heights, Hebbal",
    city: "Bengaluru",
    state: "Karnataka",
    pin: "560024",
    rent: 34000,
    deposit: 150000,
    bedrooms: 2,
    bathrooms: 2,
    sqft: 1180,
    furnishing: "Semi-Furnished",
    parking: true,
    availableFrom: "2026-03-01",
    amenities: ["Lift", "Gym", "Swimming Pool", "Children's Play Area"],
    images: gallery(5, 1),
    status: "Occupied",
    tenantId: "t3",
  }),
  P({
    id: "p5",
    ownerId: "o1",
    title: "HSR Layout Family Home",
    type: "Independent House",
    description:
      "Duplex house with terrace garden, three bedrooms and a separate study. Close to schools and parks.",
    address: "27th Main, Sector 2, HSR Layout",
    city: "Bengaluru",
    state: "Karnataka",
    pin: "560102",
    rent: 56000,
    deposit: 250000,
    bedrooms: 3,
    bathrooms: 3,
    sqft: 2100,
    furnishing: "Unfurnished",
    parking: true,
    availableFrom: "2026-04-01",
    amenities: ["Terrace", "Power Backup", "Pet Friendly"],
    images: gallery(2, 5),
    status: "Occupied",
    tenantId: "t4",
  }),
  P({
    id: "p6",
    ownerId: "o1",
    title: "Palm Court 302",
    type: "Apartment",
    description:
      "Resort-style 2BHK in a complex with a pool and landscaped courtyard. Currently getting a fresh coat of paint and new fittings.",
    address: "Palm Court, OMR, Thoraipakkam",
    city: "Chennai",
    state: "Tamil Nadu",
    pin: "600097",
    rent: 28000,
    deposit: 100000,
    bedrooms: 2,
    bathrooms: 2,
    sqft: 1100,
    furnishing: "Semi-Furnished",
    parking: true,
    availableFrom: "2026-12-20",
    amenities: ["Swimming Pool", "Lift", "24x7 Security"],
    images: gallery(6, 4),
    status: "Under Maintenance",
  }),
  P({
    id: "p7",
    ownerId: "o1",
    title: "Adyar Riverside 2BHK",
    type: "Apartment",
    description: "Elegant 2BHK near the Adyar river with a modular kitchen and covered parking.",
    address: "Gandhi Nagar, Adyar",
    city: "Chennai",
    state: "Tamil Nadu",
    pin: "600020",
    rent: 32000,
    deposit: 120000,
    bedrooms: 2,
    bathrooms: 2,
    sqft: 1050,
    furnishing: "Semi-Furnished",
    parking: true,
    availableFrom: "2026-05-01",
    amenities: ["Lift", "Power Backup"],
    images: gallery(4, 6),
    status: "Occupied",
    tenantId: "t5",
  }),
  P({
    id: "p8",
    ownerId: "o2",
    title: "Jubilee Hills Penthouse",
    type: "Penthouse",
    description:
      "Luxury penthouse with a private terrace deck, panoramic views and premium Italian marble finishes.",
    address: "Road No. 36, Jubilee Hills",
    city: "Hyderabad",
    state: "Telangana",
    pin: "500033",
    rent: 125000,
    deposit: 600000,
    bedrooms: 4,
    bathrooms: 5,
    sqft: 4200,
    furnishing: "Furnished",
    parking: true,
    availableFrom: "2026-12-05",
    amenities: ["Private Terrace", "Gym", "Swimming Pool", "Concierge", "24x7 Security"],
    images: gallery(5, 1, 4),
    status: "Available",
    createdAt: "2026-11-18T10:00:00.000Z",
  }),
  P({
    id: "p9",
    ownerId: "o2",
    title: "Gachibowli Smart 2BHK",
    type: "Apartment",
    description: "Modern 2BHK near the financial district with smart locks and app-based access.",
    address: "My Home Avatar, Gachibowli",
    city: "Hyderabad",
    state: "Telangana",
    pin: "500032",
    rent: 38000,
    deposit: 150000,
    bedrooms: 2,
    bathrooms: 2,
    sqft: 1250,
    furnishing: "Semi-Furnished",
    parking: true,
    availableFrom: "2026-12-10",
    amenities: ["Wi-Fi", "Gym", "Lift", "Clubhouse"],
    images: gallery(1, 6),
    status: "Available",
    createdAt: "2026-11-15T10:00:00.000Z",
  }),
  P({
    id: "p10",
    ownerId: "o2",
    title: "Banjara Studio Suite",
    type: "Studio",
    description: "Compact furnished studio with balcony, ideal for a single working professional.",
    address: "Road No. 12, Banjara Hills",
    city: "Hyderabad",
    state: "Telangana",
    pin: "500034",
    rent: 18000,
    deposit: 54000,
    bedrooms: 1,
    bathrooms: 1,
    sqft: 420,
    furnishing: "Furnished",
    parking: false,
    availableFrom: "2026-12-01",
    amenities: ["Wi-Fi", "Housekeeping", "Power Backup"],
    images: gallery(3, 5),
    status: "Available",
  }),
];

const tenants: Tenant[] = [
  { id: "t1", ownerId: "o1", userId: "u-t1", name: "Priya Sharma", email: DEMO.tenant.email, phone: "+91 90080 33445", avatar: "https://i.pravatar.cc/150?img=45", propertyId: "p1", rent: 48000, deposit: 200000, startDate: "2026-01-01", durationMonths: 12 },
  { id: "t2", ownerId: "o1", name: "Rohan Iyer", email: "rohan.iyer@gmail.com", phone: "+91 98861 22110", avatar: "https://i.pravatar.cc/150?img=33", propertyId: "p2", rent: 95000, deposit: 500000, startDate: "2026-02-15", durationMonths: 24 },
  { id: "t3", ownerId: "o1", name: "Ananya Gupta", email: "ananya.g@outlook.com", phone: "+91 97422 67890", avatar: "https://i.pravatar.cc/150?img=32", propertyId: "p4", rent: 34000, deposit: 150000, startDate: "2026-03-01", durationMonths: 11 },
  { id: "t4", ownerId: "o1", name: "Vikram Nair", email: "vikram.nair@yahoo.com", phone: "+91 99860 55443", avatar: "https://i.pravatar.cc/150?img=68", propertyId: "p5", rent: 56000, deposit: 250000, startDate: "2026-04-01", durationMonths: 12 },
  { id: "t5", ownerId: "o1", name: "Meera Krishnan", email: "meera.k@gmail.com", phone: "+91 94440 12398", avatar: "https://i.pravatar.cc/150?img=44", propertyId: "p7", rent: 32000, deposit: 120000, startDate: "2026-05-01", durationMonths: 11 },
];

const statusGrid: Record<string, PaymentStatus[]> = {
  t1: ["Paid", "Paid", "Pending"],
  t2: ["Paid", "Paid", "Paid"],
  t3: ["Paid", "Paid", "Overdue"],
  t4: ["Paid", "Partially Paid", "Pending"],
  t5: ["Paid", "Paid", "Paid"],
};
const months = ["2026-09", "2026-10", "2026-11"];
const methods = ["UPI", "Card", "Net Banking", "Bank Transfer"] as const;

const payments: Payment[] = tenants.flatMap((t, ti) =>
  months.map((m, mi) => {
    const status = statusGrid[t.id]?.[mi] ?? "Paid";
    const due = `${m}-05`;
    const paid = status === "Paid" || status === "Partially Paid";
    const paidAmount = status === "Paid" ? t.rent : status === "Partially Paid" ? Math.round(t.rent / 2) : 0;
    const p: Payment = {
      id: `pay-${t.id}-${m}`,
      txnId: `TXN${m.replace("-", "")}${String(ti + 1).padStart(2, "0")}${4821 + mi * 7}`,
      tenantId: t.id,
      propertyId: t.propertyId,
      ownerId: t.ownerId,
      month: m,
      amount: t.rent,
      paidAmount,
      dueDate: due,
      status,
    };
    if (paid) {
      p.paidDate = `${m}-0${2 + ((ti + mi) % 4)}`;
      p.method = methods[(ti + mi) % methods.length] ?? "UPI";
    }
    return p;
  }),
);

const maintenance: MaintenanceRequest[] = [
  { id: "MR-1042", tenantId: "t1", propertyId: "p1", ownerId: "o1", category: "Plumbing", title: "Kitchen sink leaking", description: "Water is dripping under the kitchen sink and the cabinet base is getting damp.", images: [img(4)], priority: "High", status: "In Progress", createdAt: "2026-11-22T09:30:00.000Z", responses: [{ from: "owner", text: "Plumber scheduled for Saturday 11 AM.", at: "2026-11-22T14:00:00.000Z" }] },
  { id: "MR-1039", tenantId: "t3", propertyId: "p4", ownerId: "o1", category: "Electrical", title: "Bedroom fan not working", description: "Ceiling fan in the master bedroom stopped working after a power cut.", images: [], priority: "Medium", status: "Submitted", createdAt: "2026-11-25T18:10:00.000Z", responses: [] },
  { id: "MR-1031", tenantId: "t2", propertyId: "p2", ownerId: "o1", category: "Cleaning", title: "Water tank cleaning", description: "Overhead tank cleaning is due as per the society schedule.", images: [], priority: "Low", status: "Resolved", createdAt: "2026-11-02T08:00:00.000Z", responses: [{ from: "owner", text: "Tank cleaned on 5 Nov. Thanks for the reminder.", at: "2026-11-05T12:00:00.000Z" }] },
  { id: "MR-1027", tenantId: "t4", propertyId: "p5", ownerId: "o1", category: "Appliance Repair", title: "Geyser making noise", description: "Bathroom geyser makes a loud noise while heating.", images: [img(3)], priority: "Medium", status: "Submitted", createdAt: "2026-11-26T07:45:00.000Z", responses: [] },
  { id: "MR-1015", tenantId: "t1", propertyId: "p1", ownerId: "o1", category: "Painting", title: "Balcony wall paint peeling", description: "Paint on the balcony wall is peeling after the monsoon.", images: [], priority: "Low", status: "Resolved", createdAt: "2026-10-10T10:00:00.000Z", responses: [{ from: "owner", text: "Touch-up done on 18 Oct.", at: "2026-10-18T10:00:00.000Z" }] },
];

const agreements: Agreement[] = [
  { id: "AGR-2026-001", tenantId: "t1", propertyId: "p1", ownerId: "o1", startDate: "2026-01-01", endDate: "2026-12-31", rent: 48000, deposit: 200000, status: "Expiring Soon", documentName: "Skyline-1204-Lease.pdf" },
  { id: "AGR-2026-002", tenantId: "t2", propertyId: "p2", ownerId: "o1", startDate: "2026-02-15", endDate: "2028-02-14", rent: 95000, deposit: 500000, status: "Active", documentName: "Whitefield-Villa-Lease.pdf" },
  { id: "AGR-2026-003", tenantId: "t3", propertyId: "p4", ownerId: "o1", startDate: "2026-03-01", endDate: "2027-01-31", rent: 34000, deposit: 150000, status: "Active", documentName: "Lakeview-803-Lease.pdf" },
  { id: "AGR-2026-004", tenantId: "t4", propertyId: "p5", ownerId: "o1", startDate: "2026-04-01", endDate: "2027-03-31", rent: 56000, deposit: 250000, status: "Active" },
  { id: "AGR-2026-005", tenantId: "t5", propertyId: "p7", ownerId: "o1", startDate: "2026-05-01", endDate: "2027-03-31", rent: 32000, deposit: 120000, status: "Active", documentName: "Adyar-2BHK-Lease.pdf" },
];

const conversations: Conversation[] = [
  {
    id: "c1",
    ownerId: "o1",
    tenantUserId: "u-t1",
    tenantName: "Priya Sharma",
    ownerName: "Arjun Mehta",
    propertyTitle: "Skyline Residences 1204",
    unreadFor: ["o1"],
    messages: [
      { id: "m1", from: "u-t1", text: "Hi Arjun, the plumber visited today but needs a replacement part.", at: "2026-11-26T10:12:00.000Z" },
      { id: "m2", from: "o1", text: "Thanks Priya. I've ordered it, should arrive by Friday.", at: "2026-11-26T11:02:00.000Z" },
      { id: "m3", from: "u-t1", text: "Great. Also, I'd like to discuss renewing the lease for next year.", at: "2026-11-27T08:40:00.000Z" },
    ],
  },
  {
    id: "c2",
    ownerId: "o1",
    tenantUserId: "u-t3",
    tenantName: "Ananya Gupta",
    ownerName: "Arjun Mehta",
    propertyTitle: "Lakeview Heights 803",
    unreadFor: ["o1"],
    messages: [
      { id: "m4", from: "u-t3", text: "Sorry for the delay in rent this month, will pay by Monday.", at: "2026-11-25T19:20:00.000Z" },
    ],
  },
  {
    id: "c3",
    ownerId: "o1",
    tenantUserId: "u-t2",
    tenantName: "Rohan Iyer",
    ownerName: "Arjun Mehta",
    propertyTitle: "Whitefield Garden Villa",
    unreadFor: [],
    messages: [
      { id: "m5", from: "o1", text: "Hi Rohan, society maintenance will be on Sunday morning.", at: "2026-11-20T09:00:00.000Z" },
      { id: "m6", from: "u-t2", text: "Noted, thanks for the heads up!", at: "2026-11-20T09:30:00.000Z" },
    ],
  },
];

const N = (n: AppNotification) => n;
const notifications: AppNotification[] = [
  N({ id: "n1", userId: "o1", type: "Rent Payment Received", title: "Rent received from Rohan Iyer", body: "₹95,000 for November 2026 via UPI.", at: "2026-11-03T10:00:00.000Z", read: false }),
  N({ id: "n2", userId: "o1", type: "Rent Overdue", title: "Rent overdue — Lakeview Heights 803", body: "Ananya Gupta's November rent of ₹34,000 is overdue.", at: "2026-11-26T09:00:00.000Z", read: false }),
  N({ id: "n3", userId: "o1", type: "New Maintenance Request", title: "Geyser making noise", body: "Vikram Nair raised a request for HSR Layout Family Home.", at: "2026-11-26T07:45:00.000Z", read: false }),
  N({ id: "n4", userId: "o1", type: "Agreement Expiring", title: "Agreement expiring in 34 days", body: "Skyline Residences 1204 lease ends on 31 Dec 2026.", at: "2026-11-25T08:00:00.000Z", read: true }),
  N({ id: "n5", userId: "o1", type: "New Message", title: "New message from Priya Sharma", body: "I'd like to discuss renewing the lease for next year.", at: "2026-11-27T08:40:00.000Z", read: false }),
  N({ id: "n6", userId: "o1", type: "Rent Payment Pending", title: "Rent pending — HSR Layout", body: "Vikram Nair's November rent is pending.", at: "2026-11-06T09:00:00.000Z", read: true }),
  N({ id: "n7", userId: "u-t1", type: "Rent Payment Pending", title: "November rent is due", body: "₹48,000 for Skyline Residences 1204 is pending.", at: "2026-11-05T09:00:00.000Z", read: false }),
  N({ id: "n8", userId: "u-t1", type: "Maintenance Request Updated", title: "MR-1042 is In Progress", body: "Plumber scheduled for Saturday 11 AM.", at: "2026-11-22T14:00:00.000Z", read: false }),
  N({ id: "n9", userId: "u-t1", type: "Agreement Expiring", title: "Your lease ends on 31 Dec 2026", body: "Request a renewal from your Rental Agreement page.", at: "2026-11-25T08:00:00.000Z", read: true }),
  N({ id: "n10", userId: "u-t1", type: "New Message", title: "New message from Arjun Mehta", body: "I've ordered it, should arrive by Friday.", at: "2026-11-26T11:02:00.000Z", read: true }),
];

export function seedDB(): DB {
  return {
    users: structuredClone(users),
    sessionUserId: null,
    properties: structuredClone(properties),
    tenants: structuredClone(tenants),
    payments: structuredClone(payments),
    maintenance: structuredClone(maintenance),
    agreements: structuredClone(agreements),
    conversations: structuredClone(conversations),
    notifications: structuredClone(notifications),
    favorites: {},
    inquiries: [],
  };
}

export const PROPERTY_TYPES = ["Apartment", "Villa", "Studio", "Independent House", "Penthouse"];
export const AMENITIES = [
  "Lift", "Power Backup", "Gym", "Swimming Pool", "24x7 Security", "Clubhouse", "Wi-Fi",
  "Pet Friendly", "Private Garden", "Housekeeping", "Children's Play Area", "Terrace",
];
export const STOCK_IMAGES = [1, 2, 3, 4, 5, 6].map(img);
