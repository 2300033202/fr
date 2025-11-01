import React, { Component } from 'react';

class SignUp extends Component {
  constructor(props) {
    super(props);
    this.state = {
      step: 'signup', // 'signup' | 'verify'
      email: '',
      fullname: '',
      role: '',
      password: ''
    };

    this.handleSignup = this.handleSignup.bind(this);
    this.handleVerifyOtp = this.handleVerifyOtp.bind(this);
    this.handleKeyPress = this.handleKeyPress.bind(this);
  }

  async handleSignup(e) {
    e.preventDefault();

    const fullname = document.getElementById('fullname').value.trim();
    const email = document.getElementById('email').value.trim();
    const role = document.getElementById('role').value;
    const password = document.getElementById('signuppassword').value;
    const confirm = document.getElementById('confirmpassword').value;

    ['fullname', 'email', 'role', 'signuppassword', 'confirmpassword'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.border = '';
    });

    if (!fullname) return this.highlight('fullname');
    if (!email || !/^[^@]+@[^@]+\.[^@]+$/.test(email)) return this.highlight('email', 'Invalid email');
    if (!role) return this.highlight('role');
    if (!password) return this.highlight('signuppassword');
    if (password !== confirm) return this.highlight('signuppassword', 'Passwords do not match');

    const data = { fullname, email, role, password };

    try {
      const res = await fetch("http://localhost:8419/users/signup", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
        credentials: 'include'
      });
      const text = await res.text();
      this.getResponse(text, () => {
        this.setState({ step: 'verify', email, fullname, role, password });
      });
    } catch (err) {
      alert(err.message || "Server error");
    }
  }

  async handleVerifyOtp(e) {
    e.preventDefault();
    const otp = document.getElementById('otp').value.trim();
    if (!otp || otp.length !== 6) {
      document.getElementById('otp').style.border = '1px solid red';
      alert('Enter 6-digit OTP');
      return;
    }

    try {
      const res = await fetch("http://localhost:8419/users/verify-otp", {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: this.state.email, otp }),
        credentials: 'include'
      });
      const text = await res.text();
      this.getResponse(text, () => {
        alert('Account verified! You can now sign in.');
        if (this.props.showSignin) this.props.showSignin();
      });
    } catch (err) {
      alert(err.message || "Server error");
    }
  }

  highlight(id, msg = 'Required') {
    const el = document.getElementById(id);
    if (el) {
      el.style.border = '1px solid red';
      el.focus();
    }
    alert(msg);
  }

  getResponse(res, onSuccess) {
    if (!res) return alert("No response from server.");
    const [code, message] = res.split('::');
    if (code === "200") {
      alert(message);
      if (onSuccess) onSuccess();
    } else {
      alert(message);
    }
  }

  handleKeyPress(e) {
    if (e.key === 'Enter') {
      this.state.step === 'signup' ? this.handleSignup(e) : this.handleVerifyOtp(e);
    }
  }

  render() {
    const { step } = this.state;

    return (
      <div className="w-full max-w-md mx-auto p-6 bg-white rounded-2xl shadow-xl">
        {step === 'signup' ? (
          <>
            <h2 className="text-center text-2xl font-bold mb-6 bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-600 bg-clip-text text-transparent">
              Create Your Officer Account
            </h2>

            <form onKeyDown={this.handleKeyPress} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-purple-700">Full Name</label>
                  <input id="fullname" type="text"
                    className="w-full h-12 border border-gray-300 rounded-lg bg-gray-50 px-4 text-base mt-1 focus:outline-none focus:ring-2 focus:ring-pink-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-purple-700">Email</label>
                  <input id="email" type="email"
                    className="w-full h-12 border border-gray-300 rounded-lg bg-gray-50 px-4 text-base mt-1 focus:outline-none focus:ring-2 focus:ring-pink-500"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-purple-700">Select Officer Role</label>
                  <select id="role"
                    className="w-full h-12 border border-gray-300 rounded-lg bg-gray-50 px-4 text-base mt-1 focus:outline-none focus:ring-2 focus:ring-pink-500 appearance-none"
                  >
                    <option value="">Select Role</option>
                    <option value="admin">Admin</option>
                    <option value="officer">Officer</option>
                    <option value="user">User</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-purple-700">Password</label>
                  <input id="signuppassword" type="password"
                    className="w-full h-12 border border-gray-300 rounded-lg bg-gray-50 px-4 text-base mt-1 focus:outline-none focus:ring-2 focus:ring-pink-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-purple-700">Confirm Password</label>
                  <input id="confirmpassword" type="password"
                    className="w-full h-12 border border-gray-300 rounded-lg bg-gray-50 px-4 text-base mt-1 focus:outline-none focus:ring-2 focus:ring-pink-500"
                  />
                </div>
              </div>

              <button type="button" onClick={this.handleSignup}
                className="w-full h-12 bg-gradient-to-r from-orange-400 via-pink-500 to-purple-600 text-white rounded-lg font-semibold text-lg mt-6 hover:from-yellow-400 hover:via-pink-500 hover:to-purple-700 transition-all shadow-md hover:shadow-lg">
                Register
              </button>

              <p className="text-center text-sm mt-4 text-gray-600">
                Already have an account?{' '}
                <span onClick={() => this.props.showSignin?.()} className="text-pink-500 font-medium cursor-pointer hover:text-purple-700 hover:underline">
                  Sign In
                </span>
              </p>
            </form>
          </>
        ) : (
          <>
            <h2 className="text-center text-2xl font-bold mb-6 bg-gradient-to-r from-green-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">
              Verify Your Email
            </h2>
            <div className="text-center text-sm text-gray-600 mb-6">
              We sent a 6-digit OTP to <strong>{this.state.email}</strong>
            </div>

            <form onKeyDown={this.handleKeyPress} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-purple-700">Enter OTP</label>
                <input id="otp" type="text" maxLength="6" placeholder="123456"
                  className="w-full h-12 text-center text-xl font-mono border border-gray-300 rounded-lg bg-gray-50 px-4 mt-1 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>

              <button type="button" onClick={this.handleVerifyOtp}
                className="w-full h-12 bg-gradient-to-r from-green-400 to-blue-600 text-white rounded-lg font-semibold text-lg hover:from-green-500 hover:to-blue-700 transition-all shadow-md hover:shadow-lg">
                Verify OTP
              </button>

              <p className="text-center text-xs text-gray-500">
                Didn’t receive? Check spam or{' '}
                <span onClick={() => this.setState({ step: 'signup' })} className="text-pink-500 cursor-pointer hover:underline">
                  try again
                </span>
              </p>
            </form>
          </>
        )}
      </div>
    );
  }
}

export default SignUp;
