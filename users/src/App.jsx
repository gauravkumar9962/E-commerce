import { createContext, useState, React, useEffect } from 'react'
import './App.css'
import Header from './component/Header'
import Footer from './component/Footer'
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom'
import Home from './Pages/Home'
import ProductListing from './Pages/ProductListing'
import ProductDetails from './Pages/ProductDetails'
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import ProductZoom from './component/ProductZoom'
import { IoCloseSharp } from 'react-icons/io5'
import { ProductDetailsComponent } from './component/ProductDetail'
import Login from './Pages/Login'
import Register from './Pages/Register'
import CartPanel from './component/CartPanel'
import CartPage from './Pages/Cart'
import Verify from './Pages/Verify'
import toast, { Toaster } from 'react-hot-toast';
import ForgetPassword from './Pages/ForgetPassword'
import Checkout from './Pages/Checkout'
import MyAccount from './Pages/MyAccount'
import MyList from './Pages/MyList'
import Orders from './Pages/Orders'
import { fetchDataFromApi } from './utils/api'

const MyContext = createContext();

function App() {

  const [openProductDetailsModal, setOpenProductDetailsModal] = useState(false);
  const [fullWidth] = useState(true);
  const [maxWidth] = useState('lg');
  const [isLogin, setIsLogin] = useState(false);
  const [userData, setUserData] = useState(null);

  const [openCartPanel, setOpenCartPanel] = useState(false);

  const toggleCartPanel = (newOpen) => () => {
    setOpenCartPanel(newOpen);
  };

  const handleCloseProductDetailsModal = () => {
    setOpenProductDetailsModal(false);
  };

  useEffect(() => {
    const token = localStorage.getItem('accessToken');

    const handleSessionExpired = () => {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      setIsLogin(false);
      setUserData(null);
      openAlertBox("error", "Your session is over, please login again");

      setTimeout(() => {
        window.location.href = "/login";
      }, 1500); // gives the alert time to show before redirecting
    };

    if (token && token !== "undefined" && token !== "null" && token !== "") {
      setIsLogin(true);

      fetchDataFromApi(`/api/user/user-details`)
        .then((res) => {
          const errorData = res?.response?.data || res;

          if (
            errorData?.error === true ||
            errorData?.message === "jwt expired"
          ) {
            handleSessionExpired();
          } else {
            setUserData(res?.data);
          }
        })

    }

  }, [isLogin]);


  const openAlertBox = (status, msg, options = {}) => {
    if (status === "success") {
      toast.success(msg);
    }
    if (status === "error") {
      toast.error(msg);
    }
    if (status === "promise") {
      return toast.promise(
        options.promise, // <-- Must be a valid Promise!
        {
          loading: msg || "Loading...",
          success: (res) => {
            return <b>{options.success || res?.message || "Success!"}</b>;
          },
          error: (err) => {
            return <b>{options.error || err?.message || "Something went wrong!"}</b>;
          },

        });
    }
  }

  const values = {
    setOpenProductDetailsModal,
    setOpenCartPanel,
    toggleCartPanel,
    openCartPanel,
    openAlertBox,
    isLogin,
    setIsLogin,
    setUserData,
    userData,
  }

  return (
    <>
      <BrowserRouter>
        <MyContext.Provider value={values}>
          <Header />
          <Routes>
            <Route path={"/"} exact={true} element={<Home />} />
            <Route path={"/productListing"} exact={true} element={<ProductListing />} />
            <Route path={"/productDetails/:id"} exact={true} element={<ProductDetails />} />
            <Route path={"/Login"} exact={true} element={<Login />} />
            <Route path={"/register"} exact={true} element={<Register />} />
            <Route path={"/cart"} exact={true} element={<CartPage />} />
            <Route path={"/verify"} exact={true} element={<Verify />} />
            <Route path={"/forget-password"} exact={true} element={<ForgetPassword />} />
            <Route path={"/checkout"} exact={true} element={<Checkout />} />
            <Route path={"/my-account"} exact={true} element={<MyAccount />} />
            <Route path={"/my-list"} exact={true} element={<MyList />} />
            <Route path={"/my-orders"} exact={true} element={<Orders />} />
          </Routes>
          <Footer />
          <CartPanel />
        </MyContext.Provider>
      </BrowserRouter>

      <Toaster />

      <Dialog
        fullWidth={fullWidth}
        maxWidth={maxWidth}
        open={openProductDetailsModal}
        onClose={handleCloseProductDetailsModal}
        aria-labelledby="alert-dialog-title"
        aria-describedby="alert-dialog-description"
        role="alertdialog"
        className='productDetailsModal'
      >
        <DialogContent>
          <div className='flex items-center !w-full ProductDetailsModalContainer relative'>
            <Button className='!w-[40px] !h-[40px] !min-w-[40px] !rounded-full !text-[#000] absolute! !right-[0px] !bg-[#f1f1f1]' onClick={handleCloseProductDetailsModal}><IoCloseSharp className='text-[20px]' /></Button>
            <div className='col1 !w-[40%] !mr-[60px]'>
              <ProductZoom />
            </div>

            <div className='col2 !w-[60%] !ml-[50px] productContent'>
              <ProductDetailsComponent />
            </div>
          </div>
        </DialogContent>
      </Dialog>


    </>
  )
}

export default App
export { MyContext }