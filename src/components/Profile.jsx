import React, { Component, createRef } from "react";
import { getSession, callApi } from "./api";

import {
  FaHome, FaPlusSquare, FaRegFileAlt, FaUser, FaCamera, FaCheckCircle,
  FaPhone, FaMapMarkerAlt, FaEdit, FaSignOutAlt, FaMoon, FaSun, FaBell, FaSms, FaExclamationTriangle
} from "react-icons/fa";

const HeaderBar = ({ username }) => (
  <header className="fixed top-0 left-0 w-full z-50 bg-gradient-to-r from-pink-400 via-purple-500 to-indigo-600 shadow h-[60px] flex items-center px-7">
    <span className="text-2xl md:text-[1.85rem] font-extrabold tracking-tight text-white font-sans">
      Grievance Portal
    </span>
    <div className="ml-auto flex items-center font-medium gap-3">
      <span className="text-white text-base md:text-lg">
        Welcome, {username || "User"}
      </span>
      <button
        className="ml-3 bg-gradient-to-r from-orange-400 to-pink-500 hover:from-orange-500 hover:to-pink-600 text-white font-semibold py-2 px-7 rounded-full text-lg transition-all shadow focus:outline-none"
        onClick={() => {
          window.sessionStorage.clear();
          window.location.replace("/");
        }}
      >
        Logout
      </button>
    </div>
  </header>
);

const TabButton = ({ label, active, onClick }) => (
  <button
    className={`px-4 py-2 rounded-xl transition font-semibold text-base ${active
      ? "bg-gradient-to-r from-pink-400 to-yellow-400 text-white shadow-md"
      : "bg-gray-100 text-purple-700 border border-purple-200 hover:bg-purple-100"}`}
    style={{ marginRight: 8 }}
    onClick={onClick}
    type="button"
  >
    {label}
  </button>
);

const CenteredBottomNav = ({ active }) => (
  <nav className="fixed bottom-5 w-full z-50 flex justify-center pointer-events-none">
    <div
      className="pointer-events-auto flex justify-between items-center
        rounded-[2.2rem] shadow-xl bg-white/95 border border-gray-100
        px-7 py-2 max-w-[420px] w-[90vw]"
      style={{ transition: "all 0.2s", minWidth: 290 }}
    >
      <a href="/dashboard" className={`flex flex-col items-center mx-2 ${active === "dashboard" ? "text-blue-600" : "text-gray-700 hover:text-pink-500"}`}><FaHome size={24} /><span className="text-xs mt-1">Dashboard</span></a>
      <a href="/complaints" className={`flex flex-col items-center mx-2 ${active === "complaints" ? "text-blue-600" : "text-gray-700 hover:text-pink-500"}`}><FaPlusSquare size={24} /><span className="text-xs mt-1">Submit</span></a>
      <a href="/mycomplaints" className={`flex flex-col items-center mx-2 ${active === "mycomplaints" ? "text-blue-600" : "text-gray-700 hover:text-pink-500"}`}><FaRegFileAlt size={24} /><span className="text-xs mt-1">My Complaints</span></a>
      <a href="/profile" className={`flex flex-col items-center mx-2 ${active === "profile" ? "text-blue-600" : "text-gray-700 hover:text-pink-500"}`}><FaUser size={24} /><span className="text-xs mt-1">Profile</span></a>
    </div>
  </nav>
);

class Profile extends Component {
  constructor(props) {
    super(props);
    this.state = {
      id: "",
      fullname: "",
      username: "",
      email: "",
      phone: "",
      address: "",
      department: "",
      role: "Citizen",
      status: "Active",
      dateJoined: "",
      lastLogin: "",
      region: "",
      verified: true,
      profilePic: "",
      aboutMe: "",
      grievanceCount: 0,
      resolvedCount: 0,
      pendingCount: 0,
      underReviewCount: 0,
      avgResolve: 2,
      lastComplaint: { title: "No complaints yet", status: "N/A" },
      theme: localStorage.getItem("appTheme") || "light",
      emailAlerts: true,
      smsUpdates: false,
      proactiveRemind: false,
      badges: [], // Badges removed
      editing: false,
      activeTab: "Profile Info",
      password: "",
      newPassword: "",
      showPass: false,
      error: "",
      mailStatus: ""
    };
    this.fileInputRef = createRef();
  }

  componentDidMount() {
  const csrid = getSession("csrid");
  if (!csrid) return window.location.replace("/");

  callApi("POST", "http://localhost:8419/users/getprofile", JSON.stringify({ csrid }), (res) => {
    try {
      const data = JSON.parse(res); // Now returns JSON
      this.setState({
        fullname: data.fullname || "User",
        email: data.email || "",
        role: data.role || "user",
        // Add more fields if you extend User.java
      });
    } catch (e) {
      this.setState({ error: "Invalid response" });
    }
  });
}

  handleChange = (e) => this.setState({ [e.target.name]: e.target.value });

  handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => this.setState({ profilePic: reader.result });
      reader.readAsDataURL(file);
    }
  };

  saveProfile = () => {
    this.setState({ editing: false, error: "Success: Profile updated." });
    setTimeout(() => this.setState({ error: "" }), 2000);
  };

  handleThemeChange = () => {
    const newTheme = this.state.theme === "light" ? "dark" : "light";
    localStorage.setItem("appTheme", newTheme);
    this.setState({ theme: newTheme }, () => {
      document.body.className = newTheme === "dark" ? "bg-gray-900" : "";
    });
  };

  handlePasswordChange = () => {
    this.setState({ mailStatus: "Verification email sent to :" + this.state.email });
    setTimeout(() => this.setState({ mailStatus: "" }), 3000);
  };

  render() {
    const {
      id, fullname, username, email, phone, address, department, role, status, dateJoined, lastLogin,
      profilePic, aboutMe, region, verified, grievanceCount, resolvedCount, pendingCount, underReviewCount,
      avgResolve, lastComplaint, badges, theme, emailAlerts, smsUpdates, proactiveRemind,
      editing, activeTab, password, newPassword, showPass, error, mailStatus
    } = this.state;

    return (
      <>
        <HeaderBar username={fullname} />
        <main className={`${theme === "dark" ? "bg-gray-900 text-white" : "bg-gradient-to-br from-purple-50 via-pink-50 to-yellow-50"} min-h-screen pt-[80px] flex flex-col items-center pb-32`}>
          <div className="w-full max-w-[490px] my-7 px-2">
            <div className="flex justify-center mb-5">
              <TabButton label="Profile Info" active={activeTab === "Profile Info"} onClick={() => this.setState({ activeTab: "Profile Info" })} />
              <TabButton label="Settings" active={activeTab === "Settings"} onClick={() => this.setState({ activeTab: "Settings" })} />
            </div>
            <div className={`relative bg-white/90 rounded-[2.5rem] shadow-xl px-4 md:px-8 pt-7 pb-10 flex flex-col items-center ${theme === "dark" ? "bg-gray-800 text-white" : ""}`}>
              {error && (
                <div className={`mb-4 mt-5 rounded-xl p-3 text-center font-semibold ${error.startsWith("Success") ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                  {error}
                </div>
              )}
              {mailStatus && (
                <div className="mb-3 mt-3 px-3 py-2 rounded-lg bg-green-100 text-green-700 font-bold">{mailStatus}</div>
              )}
              {activeTab === "Profile Info" && (
                <>
                  <div className="flex flex-col items-center mb-2 w-full mt-12">
                    <div className="relative w-32 h-32 rounded-full overflow-hidden border-4 border-pink-400 mb-1 flex items-center justify-center bg-gradient-to-br from-pink-100 to-purple-100 shadow-lg">
                      {profilePic ? (
                        <img src={profilePic} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        <FaUser className="w-[90%] h-[90%] text-purple-200" />
                      )}
                      <button
                        onClick={() => this.fileInputRef.current.click()}
                        className="absolute bottom-0 right-0 bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-600 text-white p-2 rounded-full shadow-md hover:scale-105 transition-transform"
                        aria-label="Change profile photo"
                      >
                        <FaCamera size={18} />
                      </button>
                      <input type="file" ref={this.fileInputRef} accept="image/*" style={{ display: "none" }} onChange={this.handleFileSelect} />
                    </div>
                    <div className="flex items-center mt-2 gap-2">
                      <h2 className="text-xl md:text-2xl font-extrabold bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-600 bg-clip-text text-transparent text-center">{fullname}</h2>
                      {verified && <span className="text-green-500 text-lg font-bold" title="Verified Citizen">✅</span>}
                    </div>
                    <span className="text-xs mt-1 px-2 py-[1px] rounded-full bg-gray-100 text-purple-700 font-medium border border-purple-200 mb-2">
                      Verified Citizen
                    </span>
                  </div>
                  <div className="flex flex-row flex-wrap justify-center gap-2 items-center w-full mb-0">
                    <span className="flex items-center gap-1 text-gray-600"><b>User ID:</b> {id}</span>
                  </div>
                  <div className="flex flex-col md:flex-row md:justify-center gap-3 w-full mt-2 mb-2">
                    <div className="flex items-center gap-1">
                      <FaPhone className="text-purple-400" />
                      {editing ?
                        <input
                          type="text"
                          name="phone"
                          value={phone}
                          onChange={this.handleChange}
                          className="border border-purple-200 rounded-xl py-1 px-2 focus:ring-2 focus:ring-pink-500 outline-none transition"
                          placeholder="Phone number"
                        />
                        :
                        <span>{phone || "--"}</span>
                      }
                    </div>
                    <div className="flex items-center gap-1">
                      <FaMapMarkerAlt className="text-pink-400" />
                      {editing ?
                        <input
                          type="text"
                          name="address"
                          value={address}
                          onChange={this.handleChange}
                          className="border border-purple-200 rounded-xl py-1 px-2 focus:ring-2 focus:ring-pink-500 outline-none transition"
                          placeholder="Address / Location"
                        />
                        :
                        <span>{address || "--"}</span>
                      }
                    </div>
                  </div>
                  <div className="flex gap-1 text-xs text-gray-500 mb-1 mt-2 items-center justify-center">
                    <span className="bg-gray-100 px-2 py-1 rounded-xl font-semibold border mr-1">{region}</span>
                    <span>
                      <span className="font-bold">Date Joined:</span> {dateJoined}
                    </span>
                    <span className="mx-1 text-gray-300">•</span>
                    <span>
                      <span className="font-bold">Last Login:</span> {lastLogin}
                    </span>
                  </div>
                  <div className="mb-2 mt-3 flex gap-3 flex-wrap justify-center">
                    <span className="inline-block px-3 py-1 rounded-xl bg-yellow-100 text-yellow-700 font-semibold border border-yellow-200 shadow">Account: {role}</span>
                    <span className="inline-block px-3 py-1 rounded-xl bg-blue-100 text-blue-700 font-semibold border border-blue-200 shadow">Status: {status}</span>
                  </div>
                  <div className="mt-5 w-full flex flex-col items-start">
                    <label className="font-bold text-md text-[#a21caf] mb-1">About Me</label>
                    <textarea
                      name="aboutMe"
                      value={aboutMe}
                      disabled={!editing}
                      onChange={this.handleChange}
                      rows={3}
                      maxLength={2000}
                      placeholder="Short info about your background or grievance interests…"
                      className="w-full p-3 rounded-2xl border border-purple-200 focus:ring-2 focus:ring-pink-500 text-base outline-none transition bg-white resize-none"
                    />
                    <span className="block text-xs text-right text-gray-400 mt-1">{aboutMe.length} / 2000</span>
                  </div>
                  {!editing && (
                    <button
                      className="mt-5 py-3 px-8 bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-600 text-white rounded-2xl font-bold shadow hover:scale-105 transition-transform text-base flex items-center gap-2"
                      onClick={() => this.setState({ editing: true })}
                      type="button"
                    >
                      <FaEdit /> Edit Profile
                    </button>
                  )}
                  {editing && (
                    <button
                      type="button"
                      className="mt-5 py-3 px-8 bg-gradient-to-r from-green-400 to-purple-400 text-white rounded-2xl font-bold shadow hover:scale-105 transition-transform text-base flex items-center gap-2"
                      onClick={this.saveProfile}
                    >
                      <FaCheckCircle /> Save Changes
                    </button>
                  )}
                </>
              )}
              {activeTab === "Settings" && (
                <div className="w-full mt-4 space-y-6">
                  <div className="flex gap-7 items-center flex-wrap">
                    {/* Theme Switcher */}
                    <div>
                      <span className="font-semibold mr-1">Theme:</span>
                      <button onClick={this.handleThemeChange}
                        className={`ml-2 px-3 py-1 rounded-xl border ${theme === "dark" ? "bg-gray-900 text-yellow-400" : "bg-gray-100 text-purple-700"}`}>
                        {theme === "dark" ? <FaMoon /> : <FaSun />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <div className="font-bold mb-2">Notifications</div>
                    <label className="flex items-center gap-2 mb-2">
                      <input type="checkbox" checked={emailAlerts} onChange={e => this.setState({ emailAlerts: e.target.checked })} />
                      <FaBell className="text-yellow-400" /> Email Alerts
                    </label>
                    <label className="flex items-center gap-2 mb-2">
                      <input type="checkbox" checked={smsUpdates} onChange={e => this.setState({ smsUpdates: e.target.checked })} />
                      <FaSms className="text-blue-400" /> SMS Updates
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" checked={proactiveRemind} onChange={e => this.setState({ proactiveRemind: e.target.checked })} />
                      <FaExclamationTriangle className="text-pink-400" /> Remind if complaint unresolved after 5 days
                    </label>
                  </div>
                  {/* Security (no two-step, just password update with email verification) */}
                  <div>
                    <div className="font-bold mb-2">Security</div>
                    <div className="w-full flex flex-col items-start mt-2">
                      <label className="block text-[1rem] font-semibold mb-[2px] text-[#a21caf]">Update Password</label>
                      <input
                        name="password"
                        type={showPass ? "text" : "password"}
                        value={password}
                        onChange={this.handleChange}
                        placeholder="Current password"
                        className="w-full mt-1 p-3 rounded-2xl border border-purple-200 focus:ring-2 focus:ring-pink-500 text-base outline-none transition bg-white"
                      />
                      <input
                        name="newPassword"
                        type={showPass ? "text" : "password"}
                        value={newPassword}
                        onChange={this.handleChange}
                        placeholder="New password"
                        className="w-full mt-2 p-3 rounded-2xl border border-purple-200 focus:ring-2 focus:ring-pink-500 text-base outline-none transition bg-white"
                      />
                      <label className="inline-flex items-center mt-2">
                        <input type="checkbox" checked={showPass} onChange={() => this.setState({ showPass: !showPass })} className="form-checkbox mr-2" />
                        <span className="text-gray-600 font-semibold">Show Password</span>
                      </label>
                      <button type="button"
                        className="mt-5 py-3 px-8 bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-600 text-white rounded-2xl font-bold shadow hover:scale-105 transition-transform text-base flex items-center gap-2"
                        onClick={this.handlePasswordChange}>
                        Update Password
                      </button>
                    </div>
                    <button
                      className="mt-7 py-3 px-8 w-full bg-gradient-to-r from-orange-400 to-pink-600 text-white rounded-2xl font-bold shadow hover:scale-105 transition-transform text-base flex items-center justify-center gap-2"
                      onClick={() => { window.sessionStorage.clear(); window.location.replace("/"); }}
                    >
                      <FaSignOutAlt /> Logout from all devices
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
          <CenteredBottomNav active="profile" />
        </main>
      </>
    );
  }
}

export default Profile;
