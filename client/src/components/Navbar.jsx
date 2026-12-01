import { Link } from "react-router-dom";

function Navbar() {
    return (
        <nav className="navbar">
            <Link to= "/" className="navbar-logo">
             <span>🩸</span>BloodConnect 
            </Link>
            <div className="navbar-links">
                <Link to="/">Home</Link>
                <Link to="/about">about</Link>
                <Link to="/login">login</Link>
                <Link to="/register" className="register-btn">Register
                </Link>
            </div>
        </nav>
    );
}
export default Navbar;