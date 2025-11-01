import React, { Component } from 'react';
import SignUp from './SignUp';

class Login extends Component {
  constructor() {
    super();
    this.state = { isSignin: true };
    this.usernameRef = React.createRef();
    this.passwordRef = React.createRef();
  }

  showSignin = () => {
    this.setState({ isSignin: true }, () => {
      if (this.usernameRef.current) this.usernameRef.current.value = "";
      if (this.passwordRef.current) this.passwordRef.current.value = "";
    });
  };

  showSignup = () => this.setState({ isSignin: false });

  async forgetpassword() {
    const email = this.usernameRef.current?.value.trim();
    if (!email || !/^[^@]+@[^@]+\.[^@]+$/.test(email)) {
      alert("Enter a valid email");
      return;
    }

    try {
      const res = await fetch(`http://localhost:8419/users/forgetpassword/${email}`, {
        method: 'GET',
        credentials: 'include'
      });
      const text = await res.text();
      const [code, msg] = text.split("::");
      alert(msg);
    } catch (err) {
      alert(err.message || "Server error");
    }
  }

  async signin(e) {
    e?.preventDefault();
    const email = this.usernameRef.current?.value.trim();
    const password = this.passwordRef.current?.value;

    if (!email || !password) return alert("Fill all fields");
    if (!/^[^@]+@[^@]+\.[^@]+$/.test(email)) return alert("Invalid email");

    try {
      const res = await fetch("http://localhost:8419/users/signin", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
        credentials: 'include'
      });

      const text = await res.text();
      if (!text) return alert("Server error");

      const parts = text.split("::");
      if (parts[0] !== "200") {
        alert(parts[1]);
        return;
      }

      // Save session
      document.cookie = `csrid=${encodeURIComponent(parts[1])};path=/`;
      document.cookie = `username=${encodeURIComponent(parts[2])};path=/`;
      window.sessionStorage.setItem("role", parts[3] || "user");

      const role = parts[3]?.toLowerCase();
      if (role === "admin") window.location.replace("/admin");
      else if (role === "officer") window.location.replace("/officer-dashboard");
      else window.location.replace("/dashboard");
    } catch (err) {
      alert(err.message || "Server error");
    }
  }

  handleKeyPress = (e) => {
    if (e.key === "Enter") this.signin();
  };

  render() {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-6 sm:p-8">
          <h1 className="text-center text-3xl sm:text-4xl font-bold mb-6 bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-600 bg-clip-text text-transparent">
            Officer Grievance Portal
          </h1>

          {this.state.isSignin ? (
            <form onKeyDown={this.handleKeyPress} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-purple-700">Email</label>
                <input ref={this.usernameRef} type="email" id="username"
                  className="w-full h-12 border border-gray-300 rounded-lg bg-gray-50 px-4 mt-1 focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-purple-700">Password</label>
                <input ref={this.passwordRef} type="password"
                  className="w-full h-12 border border-gray-300 rounded-lg bg-gray-50 px-4 mt-1 focus:outline-none focus:ring-2 focus:ring-pink-500"
                />
              </div>

              <div className="text-center text-xs text-gray-600">
                <span onClick={() => this.forgetpassword()} className="text-pink-500 cursor-pointer hover:underline">
                  Forgot Password?
                </span>
              </div>

              <button type="button" onClick={() => this.signin()}
                className="w-full h-12 bg-gradient-to-r from-orange-400 via-pink-500 to-purple-600 text-white rounded-lg font-semibold text-lg hover:from-yellow-400 hover:via-pink-500 hover:to-purple-700 transition-all shadow-md"
              >
                Sign In
              </button>

              <p className="text-center text-sm mt-4 text-gray-600">
                New user?{" "}
                <span onClick={this.showSignup} className="text-pink-500 font-medium cursor-pointer hover:underline">
                  Sign Up
                </span>
              </p>
            </form>
          ) : (
            <SignUp showSignin={this.showSignin} />
          )}
        </div>
      </div>
    );
  }
}

export default Login;
