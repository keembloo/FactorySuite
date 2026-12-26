import { useNavigate } from 'react-router-dom';
import './header.css';

const menuGroups = [
    {
        title: '기준정보 관리',
        items: [
            { label: '거래처관리', path: '/customer' },
            { label: '제품관리', path: '/product' },
            { label: '공정정의', path: '/process' },
            { label: '공정순서', path: '/processFlow' },
        ],
    },
    {
        title: '생산관리',
        items: [
            { label: '주문관리', path: '/order' },
            { label: '생산지시관리', path: '/productionOrder' },
            { label: '생산현황관리', path: '/productionStatus' },
        ],
    },
    {
        title: '재고,출하관리',
        items: [
            { label: '검사관리' },
            { label: '재고관리' },
            { label: '출고관리' },
            { label: '배송관리' },
        ],
    },
    {
        title: '시스템관리',
        items: [
            { label: '사용자관리', path: '/user' },
            { label: '작업자관리' },
            { label: '작업장관리', path: '/workCenter' },
            { label: '작업팀관리', path: '/workTeam' },
        ],
    },
];

function Header() {
    const navigate = useNavigate();

    return (
        <header className="erp-header">
            <div className="header-inner">
                <div className="logo">FactorySuite ERP</div>

                <nav className="main-menu" aria-label="주 메뉴">
                    <ul>
                        {menuGroups.map((group) => (
                            <li className="main-menu-group" key={group.title}>
                                <button type="button" className="main-menu-trigger" aria-haspopup="true">
                                    {group.title}
                                    <span className="main-menu-chevron" aria-hidden="true">▾</span>
                                </button>
                                <ul className="main-menu-dropdown">
                                    {group.items.map((item) => (
                                        <li key={item.label}>
                                            {item.path ? (
                                                <button type="button" onClick={() => navigate(item.path)}>
                                                    {item.label}
                                                </button>
                                            ) : (
                                                <button type="button" className="main-menu-unavailable" disabled title="화면 준비 중">
                                                    {item.label}<span>준비 중</span>
                                                </button>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            </li>
                        ))}
                    </ul>
                </nav>

                <div className="user-area">
                    <span className="user-name">관리자</span>
                    <button className="logout-btn">로그아웃</button>
                </div>
            </div>
        </header>
    );
}

export default Header;
