import React, { useState } from "react";

const ROLES = ["Student", "Faculty", "Company Admin"];
const COLLEGES = ["VVITU", "RVR&JC", "RVIT", "Hindu", "KITS"];
const COMPANIES = ["TCS", "HCL", "Wipro", "Deloitte", "Infosys"];
const STATUS_OPTIONS = [
  { label: "Placed (Both)", value: "both", color: "bg-green-100 text-green-800" },
  { label: "Placed (Only Offer)", value: "offer", color: "bg-amber-100 text-amber-800" },
  { label: "Off-Campus (Self Applied)", value: "offcampus", color: "bg-blue-100 text-blue-800" },
  { label: "Unplaced", value: "unplaced", color: "bg-red-100 text-red-800" },
];

function Badge({ text, color }) {
  return (
    <span className={`px-2 py-0.5 rounded text-xs font-medium ${color}`}>{text}</span>
  );
}

function Modal({ open, onClose, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/30">
      <div className="bg-white rounded-lg shadow-lg p-6 min-w-[320px] max-w-[90vw]">
        {children}
        <button className="mt-4 text-sm text-gray-500 hover:text-gray-700" onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
}

export default function PlacementDashboard() {
  const [screen, setScreen] = useState(1);
  const [role, setRole] = useState(ROLES[0]);
  const [user, setUser] = useState(null);
  const [login, setLogin] = useState({ email: "", password: "" });
  const [signup, setSignup] = useState({ fname: "", lname: "", email: "", password: "", role: ROLES[0] });
  const [showSignup, setShowSignup] = useState(false);
  const [toast, setToast] = useState("");
  const [collegeSearch, setCollegeSearch] = useState("");
  const [selectedCollege, setSelectedCollege] = useState(null);
  const [companySearch, setCompanySearch] = useState("");
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [students, setStudents] = useState([]);
  const [studentModal, setStudentModal] = useState({ open: false, edit: false, data: null });
  const [studentForm, setStudentForm] = useState({ name: "", status: STATUS_OPTIONS[0].value, package: "" });
  const [complaints, setComplaints] = useState([]);
  const [complaintModalOpen, setComplaintModalOpen] = useState(false);
  const [complaintInboxOpen, setComplaintInboxOpen] = useState(false);
  const [complaintForm, setComplaintForm] = useState({ college: COLLEGES[0], subject: "", details: "" });

  // Toast auto-hide
  React.useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(""), 2000);
      return () => clearTimeout(t);
    }
  }, [toast]);

  // Auth Handlers
  function handleLogin(e) {
    e.preventDefault();
    setUser({ email: login.email, role });
    setScreen(2);
  }
  function handleSignup(e) {
    e.preventDefault();
    setUser({ email: signup.email, role: signup.role });
    setRole(signup.role);
    setScreen(2);
  }
  function handleLogout() {
    setUser(null);
    setScreen(1);
    setShowSignup(false);
    setLogin({ email: "", password: "" });
    setSignup({ fname: "", lname: "", email: "", password: "", role: ROLES[0] });
    setSelectedCollege(null);
    setSelectedCompany(null);
  }

  // Drilldown Navigation
  function goToColleges() {
    setScreen(2);
    setSelectedCollege(null);
    setSelectedCompany(null);
  }
  function goToCompanies(college) {
    setSelectedCollege(college);
    setScreen(3);
    setSelectedCompany(null);
  }
  function goToStudents(company) {
    setSelectedCompany(company);
    setScreen(4);
  }

  // Student CRUD
  function openAddStudent() {
    setStudentForm({ name: "", status: STATUS_OPTIONS[0].value, package: "" });
    setStudentModal({ open: true, edit: false, data: null });
  }
  function openEditStudent(s) {
    setStudentForm({ name: s.name, status: s.status, package: s.package });
    setStudentModal({ open: true, edit: true, data: s });
  }
  function handleStudentFormChange(e) {
    const { name, value } = e.target;
    setStudentForm((f) => ({ ...f, [name]: value }));
  }
  function handleStudentSubmit(e) {
    e.preventDefault();
    if (!studentForm.name.trim()) return;
    const company = selectedCompany === "Off-Campus / Unplaced"
      ? studentForm.status === "unplaced" ? "Unplaced" : "Off-Campus"
      : selectedCompany;
    const packageValue = studentForm.status === "unplaced" ? 0 : Number(studentForm.package);
    if (studentModal.edit) {
      setStudents((prev) =>
        prev.map((s) =>
          s.id === studentModal.data.id
            ? { ...s, name: studentForm.name, company, status: studentForm.status, package: packageValue }
            : s
        )
      );
    } else {
      const newId = students.reduce((maxId, student) => Math.max(maxId, student.id), 0) + 1;
      setStudents((prev) => [
        ...prev,
        {
          id: newId,
          name: studentForm.name,
          college: selectedCollege,
          company,
          status: studentForm.status,
          package: packageValue,
        },
      ]);
    }
    setStudentModal({ open: false, edit: false, data: null });
  }
  function handleRemoveStudent(s) {
    if (window.confirm("Remove this student?")) {
      setStudents((prev) => prev.filter((x) => x.id !== s.id));
    }
  }

  function openComplaintForm() {
    setComplaintForm({ college: selectedCollege || COLLEGES[0], subject: "", details: "" });
    setComplaintModalOpen(true);
  }
  function handleComplaintSubmit(e) {
    e.preventDefault();
    const newComplaint = {
      id: Date.now(),
      student: user.email,
      college: complaintForm.college,
      subject: complaintForm.subject.trim(),
      details: complaintForm.details.trim(),
      status: "Open",
      submittedAt: new Date().toLocaleString(),
    };
    setComplaints((prev) => [newComplaint, ...prev]);
    setComplaintModalOpen(false);
    setToast("Complaint sent to Company Admin.");
  }
  function markComplaintResolved(complaintId) {
    setComplaints((prev) => prev.map((complaint) =>
      complaint.id === complaintId ? { ...complaint, status: "Resolved" } : complaint
    ));
  }

  // Data Filtering
  const filteredColleges = COLLEGES.filter((c) => c.toLowerCase().includes(collegeSearch.toLowerCase()));
  const companiesForCollege = COMPANIES;
  const studentsForCompany = students.filter(
    (s) =>
      s.college === selectedCollege &&
      ((selectedCompany === "Off-Campus / Unplaced" && (s.company === "Off-Campus" || s.company === "Unplaced")) ||
        s.company === selectedCompany)
  );
  const filteredCompanies = companiesForCollege.filter((co) => co.toLowerCase().includes(companySearch.toLowerCase()));
  const offCampusCount = students.filter(
    (s) => s.college === selectedCollege && (s.company === "Off-Campus" || s.company === "Unplaced")
  ).length;

  // KPIs
  const totalListed = studentsForCompany.length;
  const placedBoth = studentsForCompany.filter((s) => s.status === "both").length;
  const placedOffer = studentsForCompany.filter((s) => s.status === "offer").length;
  const offCampus = studentsForCompany.filter((s) => s.status === "offcampus").length;
  const unplaced = studentsForCompany.filter((s) => s.status === "unplaced").length;
  const highestPackage = studentsForCompany.reduce((max, s) => Math.max(max, s.package), 0);

  // UI
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center p-4 sm:p-8">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-black text-white px-4 py-2 rounded shadow z-50">{toast}</div>
      )}
      {/* Screen 1: Login/Signup */}
      {screen === 1 && (
        <div className="my-auto w-full max-w-md bg-white rounded-xl shadow-lg p-8 space-y-6">
          <h1 className="text-2xl font-bold text-center mb-2">Campus Bridge</h1>
          <div className="flex justify-center gap-2 mb-4">
            {ROLES.map((r) => (
              <button
                key={r}
                className={`px-3 py-1 rounded-full text-sm font-medium border ${role === r ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700"}`}
                onClick={() => setRole(r)}
              >
                {r}
              </button>
            ))}
          </div>
          {!showSignup ? (
            <form className="space-y-4" onSubmit={handleLogin}>
              <input
                className="w-full border rounded px-3 py-2"
                type="email"
                placeholder="Email"
                value={login.email}
                onChange={(e) => setLogin((l) => ({ ...l, email: e.target.value }))}
                required
              />
              <input
                className="w-full border rounded px-3 py-2"
                type="password"
                placeholder="Password"
                value={login.password}
                onChange={(e) => setLogin((l) => ({ ...l, password: e.target.value }))}
                required
              />
              <div className="flex justify-between items-center text-xs">
                <button
                  type="button"
                  className="text-blue-600 hover:underline"
                  onClick={() => setToast("Password reset link sent!")}
                >
                  Forgot password?
                </button>
                <span>
                  New to Dashboard?{' '}
                  <button type="button" className="text-blue-600 hover:underline" onClick={() => setShowSignup(true)}>
                    Sign up
                  </button>
                </span>
              </div>
              <button className="w-full bg-blue-600 text-white py-2 rounded font-semibold mt-2" type="submit">
                Login
              </button>
            </form>
          ) : (
            <form className="space-y-4" onSubmit={handleSignup}>
              <div className="flex gap-2">
                <input
                  className="w-1/2 border rounded px-3 py-2"
                  type="text"
                  placeholder="First Name"
                  value={signup.fname}
                  onChange={(e) => setSignup((s) => ({ ...s, fname: e.target.value }))}
                  required
                />
                <input
                  className="w-1/2 border rounded px-3 py-2"
                  type="text"
                  placeholder="Last Name"
                  value={signup.lname}
                  onChange={(e) => setSignup((s) => ({ ...s, lname: e.target.value }))}
                  required
                />
              </div>
              <input
                className="w-full border rounded px-3 py-2"
                type="email"
                placeholder="Email"
                value={signup.email}
                onChange={(e) => setSignup((s) => ({ ...s, email: e.target.value }))}
                required
              />
              <input
                className="w-full border rounded px-3 py-2"
                type="password"
                placeholder="Password"
                value={signup.password}
                onChange={(e) => setSignup((s) => ({ ...s, password: e.target.value }))}
                required
              />
              <div className="flex gap-2">
                {ROLES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    className={`flex-1 px-3 py-1 rounded-full text-sm font-medium border ${signup.role === r ? "bg-blue-600 text-white" : "bg-gray-100 text-gray-700"}`}
                    onClick={() => setSignup((s) => ({ ...s, role: r }))}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <button className="w-full bg-blue-600 text-white py-2 rounded font-semibold mt-2" type="submit">
                Sign Up
              </button>
              <button type="button" className="w-full text-gray-500 hover:text-gray-700 mt-1" onClick={() => setShowSignup(false)}>
                Back to Login
              </button>
            </form>
          )}
        </div>
      )}
      {screen > 1 && (
        <header className="w-full max-w-6xl mx-auto mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h1 className="text-2xl font-bold">Campus Bridge</h1>
          <div className="flex flex-wrap items-center gap-2">
            <Badge text={user.role} color="bg-blue-100 text-blue-800" />
            {role === "Student" && (
              <button className="border border-blue-200 text-blue-700 px-3 py-2 rounded font-medium" onClick={openComplaintForm}>
                Submit Complaint
              </button>
            )}
            {role === "Company Admin" && (
              <button className="border border-blue-200 text-blue-700 px-3 py-2 rounded font-medium" onClick={() => setComplaintInboxOpen(true)}>
                Complaints ({complaints.filter((complaint) => complaint.status === "Open").length})
              </button>
            )}
            <button className="text-sm text-gray-500 hover:text-gray-700 px-2 py-2" onClick={handleLogout}>Logout</button>
          </div>
        </header>
      )}
      {/* Screen 2: Colleges List */}
      {screen === 2 && (
        <div className="w-full max-w-5xl mx-auto">
          <div className="mb-4 flex flex-col sm:flex-row gap-2 items-center">
            <input
              className="border rounded px-3 py-2 w-full sm:w-80"
              placeholder="Search colleges..."
              value={collegeSearch}
              onChange={(e) => setCollegeSearch(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredColleges.map((c) => (
              <button
                key={c}
                className="bg-white rounded-lg shadow hover:shadow-lg p-6 flex flex-col items-center border border-gray-100 transition"
                onClick={() => goToCompanies(c)}
              >
                <span className="text-lg font-semibold mb-2">{c}</span>
                <span className="text-xs text-gray-500">{students.filter((s) => s.college === c).length} students</span>
              </button>
            ))}
          </div>
        </div>
      )}
      {/* Screen 3: Companies for College */}
      {screen === 3 && (
        <div className="w-full max-w-5xl mx-auto">
          <nav className="text-sm mb-4 flex items-center gap-2">
            <button className="text-blue-600 hover:underline" onClick={goToColleges}>Colleges</button>
            <span className="mx-1">&gt;</span>
            <span className="font-semibold">{selectedCollege}</span>
          </nav>
          <div className="mb-4 flex flex-col sm:flex-row gap-2 items-center">
            <input
              className="border rounded px-3 py-2 w-full sm:w-80"
              placeholder="Search companies..."
              value={companySearch}
              onChange={(e) => setCompanySearch(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredCompanies.map((co) => (
              <button
                key={co}
                className="bg-white rounded-lg shadow hover:shadow-lg p-6 flex flex-col items-center border border-gray-100 transition"
                onClick={() => goToStudents(co)}
              >
                <span className="text-lg font-semibold mb-2">{co}</span>
                <span className="text-xs text-gray-500">{students.filter((s) => s.college === selectedCollege && s.company === co).length} placed</span>
              </button>
            ))}
            <button
              className="bg-white rounded-lg shadow hover:shadow-lg p-6 flex flex-col items-center border border-gray-100 transition"
              onClick={() => goToStudents("Off-Campus / Unplaced")}
            >
              <span className="text-lg font-semibold mb-2">Off-Campus / Unplaced</span>
              <span className="text-xs text-gray-500">{offCampusCount} students</span>
            </button>
          </div>
        </div>
      )}
      {/* Screen 4: Student Placement List */}
      {screen === 4 && (
        <div className="w-full max-w-6xl mx-auto">
          <nav className="text-sm mb-4 flex items-center gap-2">
            <button className="text-blue-600 hover:underline" onClick={goToColleges}>Colleges</button>
            <span className="mx-1">&gt;</span>
            <button className="text-blue-600 hover:underline" onClick={() => goToCompanies(selectedCollege)}>{selectedCollege}</button>
            <span className="mx-1">&gt;</span>
            <span className="font-semibold">{selectedCompany}</span>
          </nav>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded shadow p-4 flex flex-col items-center">
              <span className="text-xs text-gray-500 mb-1">Total Listed</span>
              <span className="text-xl font-bold">{totalListed}</span>
            </div>
            <div className="bg-white rounded shadow p-4 flex flex-col items-center">
              <span className="text-xs text-gray-500 mb-1">Placed (Both Verified)</span>
              <span className="text-xl font-bold text-green-600">{placedBoth}</span>
            </div>
            <div className="bg-white rounded shadow p-4 flex flex-col items-center">
              <span className="text-xs text-gray-500 mb-1">Placed (Only Offer)</span>
              <span className="text-xl font-bold text-amber-600">{placedOffer}</span>
            </div>
            <div className="bg-white rounded shadow p-4 flex flex-col items-center">
              <span className="text-xs text-gray-500 mb-1">Off-Campus / Unplaced</span>
              <span className="text-xl font-bold text-blue-600">{offCampus + unplaced}</span>
            </div>
            <div className="bg-white rounded shadow p-4 flex flex-col items-center col-span-2 sm:col-span-1">
              <span className="text-xs text-gray-500 mb-1">Highest Package</span>
              <span className="text-xl font-bold">{highestPackage} LPA</span>
            </div>
          </div>
          {(role === "Faculty" || role === "Company Admin") && (
            <div className="mb-4 flex justify-end">
              <button
                className="bg-blue-600 text-white px-4 py-2 rounded font-semibold"
                onClick={openAddStudent}
              >
                Add Student
              </button>
            </div>
          )}
          <div className="overflow-x-auto bg-white rounded shadow">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="bg-gray-100">
                  <th className="px-4 py-2 text-left">S.No</th>
                  <th className="px-4 py-2 text-left">Student Name</th>
                  <th className="px-4 py-2 text-left">Status</th>
                  <th className="px-4 py-2 text-left">Package (LPA)</th>
                  {(role === "Faculty" || role === "Company Admin") && <th className="px-4 py-2">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {studentsForCompany.map((s, i) => {
                  const statusObj = STATUS_OPTIONS.find((opt) => opt.value === s.status);
                  return (
                    <tr key={s.id} className="border-t">
                      <td className="px-4 py-2">{i + 1}</td>
                      <td className="px-4 py-2">{s.name}</td>
                      <td className="px-4 py-2">
                        <Badge text={statusObj.label} color={statusObj.color} />
                      </td>
                      <td className="px-4 py-2">{s.package} {s.package ? "LPA" : ""}</td>
                      {(role === "Faculty" || role === "Company Admin") && (
                        <td className="px-4 py-2 flex gap-2">
                          <button
                            className="text-blue-600 hover:underline"
                            onClick={() => openEditStudent(s)}
                          >
                            Edit
                          </button>
                          <button
                            className="text-red-600 hover:underline"
                            onClick={() => handleRemoveStudent(s)}
                          >
                            Remove
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
                {studentsForCompany.length === 0 && (
                  <tr>
                    <td colSpan={role === "Faculty" || role === "Company Admin" ? 5 : 4} className="text-center py-6 text-gray-400">
                      No students found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <Modal open={studentModal.open} onClose={() => setStudentModal({ open: false, edit: false, data: null })}>
            <form className="space-y-4" onSubmit={handleStudentSubmit}>
              <h2 className="text-lg font-semibold">{studentModal.edit ? "Edit Student" : "Add Student"}</h2>
              <input
                className="w-full border rounded px-3 py-2"
                type="text"
                name="name"
                placeholder="Student Name"
                value={studentForm.name}
                onChange={handleStudentFormChange}
                required
              />
              <select
                className="w-full border rounded px-3 py-2"
                name="status"
                value={studentForm.status}
                onChange={handleStudentFormChange}
                required
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
              <input
                className="w-full border rounded px-3 py-2"
                type="number"
                name="package"
                placeholder="Package (LPA)"
                value={studentForm.package}
                onChange={handleStudentFormChange}
                min="0"
                step="0.1"
                required
              />
              <button className="w-full bg-blue-600 text-white py-2 rounded font-semibold mt-2" type="submit">
                {studentModal.edit ? "Update" : "Add"} Student
              </button>
            </form>
          </Modal>
        </div>
      )}
      <Modal open={complaintModalOpen} onClose={() => setComplaintModalOpen(false)}>
        <form className="w-[min(28rem,80vw)] space-y-4" onSubmit={handleComplaintSubmit}>
          <h2 className="text-lg font-semibold">Submit a complaint</h2>
          <p className="text-sm text-gray-500">Your complaint will be sent to the Company Admin.</p>
          <label className="block space-y-1 text-sm font-medium">
            College
            <select
              className="w-full border rounded px-3 py-2 font-normal"
              value={complaintForm.college}
              onChange={(e) => setComplaintForm((form) => ({ ...form, college: e.target.value }))}
            >
              {COLLEGES.map((college) => <option key={college} value={college}>{college}</option>)}
            </select>
          </label>
          <label className="block space-y-1 text-sm font-medium">
            Subject
            <input
              className="w-full border rounded px-3 py-2 font-normal"
              value={complaintForm.subject}
              onChange={(e) => setComplaintForm((form) => ({ ...form, subject: e.target.value }))}
              required
            />
          </label>
          <label className="block space-y-1 text-sm font-medium">
            Details
            <textarea
              className="w-full border rounded px-3 py-2 font-normal min-h-28"
              value={complaintForm.details}
              onChange={(e) => setComplaintForm((form) => ({ ...form, details: e.target.value }))}
              required
            />
          </label>
          <button className="w-full bg-blue-600 text-white py-2 rounded font-semibold" type="submit">Send Complaint</button>
        </form>
      </Modal>
      <Modal open={complaintInboxOpen} onClose={() => setComplaintInboxOpen(false)}>
        <div className="w-[min(42rem,80vw)] max-h-[70vh] overflow-y-auto space-y-4">
          <h2 className="text-lg font-semibold">Student Complaints</h2>
          {complaints.length === 0 ? (
            <p className="py-6 text-center text-sm text-gray-500">No complaints received.</p>
          ) : (
            complaints.map((complaint) => (
              <article key={complaint.id} className="border rounded p-4 space-y-2">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold">{complaint.subject}</h3>
                    <p className="text-xs text-gray-500">{complaint.college} · {complaint.student} · {complaint.submittedAt}</p>
                  </div>
                  <Badge text={complaint.status} color={complaint.status === "Open" ? "bg-amber-100 text-amber-800" : "bg-green-100 text-green-800"} />
                </div>
                <p className="text-sm whitespace-pre-wrap">{complaint.details}</p>
                {complaint.status === "Open" && (
                  <button className="text-sm text-blue-700 hover:underline" onClick={() => markComplaintResolved(complaint.id)}>
                    Mark resolved
                  </button>
                )}
              </article>
            ))
          )}
        </div>
      </Modal>
    </div>
  );
}
