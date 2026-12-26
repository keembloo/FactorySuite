import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import ItemManage from './pages/item/ItemManage';
import Customer from './pages/customer/Customer';
import Product from './pages/product/Product';
import Order from './pages/order/Order';
import Process from './pages/process/Process';
import ProcessFlow from './pages/processFlow/ProcessFlow';
import ProductionOrder from './pages/productionOrder/ProductionOrder';
import ProductionStatus from './pages/productionStatus/ProductionStatus';
import UserManagement from './pages/user/UserManagement';
import WorkCenter from './pages/workCenter/WorkCenter';
import WorkTeam from './pages/workTeam/WorkTeam';
import Header from './components/Header';
import './main.css';

ReactDOM.createRoot(document.getElementById('root')).render(
    <BrowserRouter>
        <Routes>
            <Route path="/" element={<Login />} />

            {/* 로그인 이후 페이지 — 헤더 포함 */}
            <Route path="/*" element={
                <>
                    <Header />
                    <Routes>
                        {/* <Route path="items" element={<ItemManage />} /> */}
                        <Route path="customer" element={<Customer />} />
                        <Route path="product" element={<Product />} />
                        <Route path="order" element={<Order />} />
                        <Route path="process" element={<Process />} />
                        <Route path="processFlow" element={<ProcessFlow />} />
                        <Route path="productionOrder" element={<ProductionOrder />} />
                        <Route path="productionStatus" element={<ProductionStatus />} />
                        <Route path="user" element={<UserManagement />} />
                        <Route path="workCenter" element={<WorkCenter />} />
                        <Route path="workTeam" element={<WorkTeam />} />
                    </Routes>
                </>
            }
            />
        </Routes>
    </BrowserRouter>
);
