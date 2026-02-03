import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import Home from './pages/Home';
import Events from './pages/Events';
import EventDetail from './pages/EventDetail';
import Login from './pages/Login';
import Layout from './components/Layout';
import { NotificationBanner } from './components/NotificationBanner';
import { runAutoTests } from './utils/autoTests';

function App() {
    useEffect(() => {
        // Run automated browser tests on page load
        runAutoTests();
    }, []);

    return (
        <BrowserRouter>
            <NotificationBanner />
            <Routes>
                <Route path="/" element={<Layout />}>
                    <Route index element={<Home />} />
                    <Route path="events" element={<Events />} />
                    <Route path="events/:id" element={<EventDetail />} />
                    <Route path="login" element={<Login />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default App;
