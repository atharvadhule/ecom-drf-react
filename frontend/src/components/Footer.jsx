import { Link } from "react-router-dom";

const CURRENT_YEAR = new Date().getFullYear();

function Footer() {
  const linkClass =
    "text-[14px] text-[#5f6770] no-underline transition-colors duration-150 hover:text-[#2563eb]";

  return (
    <footer className="mt-auto border-t border-[#dce3ea] bg-white">
      <div className="container-page py-12 lg:py-16">
        <div className="grid gap-10 md:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))]">
          <div className="space-y-3">
            <Link
              to="/"
              className="text-[18px] font-bold tracking-[-0.02em] text-[#2563eb] no-underline transition-opacity hover:opacity-85"
            >
              AUREN
            </Link>
            <p className="max-w-xs text-[14px] leading-6 text-[#5f6770]">
              Modern essentials, simply presented.
            </p>
          </div>

          <div>
            <h2 className="mb-3.5 text-[13px] font-semibold text-[#252b33]">
              Shop
            </h2>
            <ul className="m-0 list-none space-y-2.5 p-0">
              <li>
                <Link to="/#products" className={linkClass}>
                  All products
                </Link>
              </li>
              <li>
                <Link to="/cart" className={linkClass}>
                  Cart
                </Link>
              </li>
              <li>
                <Link to="/checkout" className={linkClass}>
                  Checkout
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="mb-3.5 text-[13px] font-semibold text-[#252b33]">
              Account
            </h2>
            <ul className="m-0 list-none space-y-2.5 p-0">
              <li>
                <Link to="/login" className={linkClass}>
                  Sign in
                </Link>
              </li>
              <li>
                <Link to="/signup" className={linkClass}>
                  Create account
                </Link>
              </li>
              <li>
                <Link to="/orders" className={linkClass}>
                  Order history
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="mb-3.5 text-[13px] font-semibold text-[#252b33]">
              Information
            </h2>
            <ul className="m-0 list-none space-y-2.5 p-0">
              <li>
                <span className="text-[14px] text-[#78818b]">Contact</span>
              </li>
              <li>
                <span className="text-[14px] text-[#78818b]">Privacy policy</span>
              </li>
              <li>
                <span className="text-[14px] text-[#78818b]">
                  Terms and conditions
                </span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-[#dce3ea] pt-6">
          <p className="text-[13px] text-[#78818b]">
            &copy; {CURRENT_YEAR} AUREN
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
