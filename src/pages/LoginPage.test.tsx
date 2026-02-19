import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { LoginPage } from './LoginPage';
import { server } from '../mocks/server';
import { http, HttpResponse, delay } from 'msw';

// --- Mock react-router-dom's useNavigate ---
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
        ...actual,
        useNavigate: () => mockNavigate,
    };
});

// --- Mock useAuth ---
const mockLogin = vi.fn();
const mockClearAuthExpiredMessage = vi.fn();
let mockAuthValues = {
    isAuthenticated: false,
    authExpiredMessage: null as string | null,
    login: mockLogin,
    clearAuthExpiredMessage: mockClearAuthExpiredMessage,
    user: null,
    token: null,
    isLoading: false,
    checkAuth: vi.fn(),
    logout: vi.fn(),
};

vi.mock('../context/AuthContext', () => ({
    useAuth: () => mockAuthValues,
}));

// --- Helper: render LoginPage with MemoryRouter ---
const renderLoginPage = () => {
    return render(
        <MemoryRouter initialEntries={['/login']}>
            <LoginPage />
        </MemoryRouter>
    );
};

describe('LoginPage', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockAuthValues = {
            isAuthenticated: false,
            authExpiredMessage: null,
            login: mockLogin,
            clearAuthExpiredMessage: mockClearAuthExpiredMessage,
            user: null,
            token: null,
            isLoading: false,
            checkAuth: vi.fn(),
            logout: vi.fn(),
        };
    });

    // ==========================================
    // 前端元素
    // ==========================================
    describe('前端元素', () => {
        it('頁面應正確渲染登入表單元素', () => {
            renderLoginPage();

            expect(screen.getByText('歡迎回來')).toBeInTheDocument();
            expect(screen.getByLabelText('電子郵件')).toBeInTheDocument();
            expect(screen.getByLabelText('密碼')).toBeInTheDocument();
            expect(screen.getByRole('button', { name: '登入' })).toBeInTheDocument();
        });

        it('Email 輸入框應有正確的 placeholder 與 autocomplete 屬性', () => {
            renderLoginPage();

            const emailInput = screen.getByLabelText('電子郵件');
            expect(emailInput).toHaveAttribute('placeholder', 'you@example.com');
            expect(emailInput).toHaveAttribute('autocomplete', 'email');
        });

        it('密碼輸入框應為 password 類型且有正確屬性', () => {
            renderLoginPage();

            const passwordInput = screen.getByLabelText('密碼');
            expect(passwordInput).toHaveAttribute('type', 'password');
            expect(passwordInput).toHaveAttribute('placeholder', '至少 8 個字元，需包含英數');
            expect(passwordInput).toHaveAttribute('autocomplete', 'current-password');
        });

        it('登入中按鈕應顯示 loading 狀態且表單 disabled', async () => {
            // Use MSW to add delay so we can observe loading state
            server.use(
                http.post('/api/login', async () => {
                    await delay(1000);
                    return HttpResponse.json({
                        accessToken: 'fake.jwt.token',
                        user: { username: 'dean', role: 'admin' },
                    });
                })
            );

            // Make login return a pending promise to keep loading state
            mockLogin.mockImplementation(() => new Promise(() => { }));

            const user = userEvent.setup();
            renderLoginPage();

            await user.type(screen.getByLabelText('電子郵件'), 'user@example.com');
            await user.type(screen.getByLabelText('密碼'), 'password1');
            await user.click(screen.getByRole('button', { name: '登入' }));

            await waitFor(() => {
                expect(screen.getByText('登入中...')).toBeInTheDocument();
            });
            expect(screen.getByLabelText('電子郵件')).toBeDisabled();
            expect(screen.getByLabelText('密碼')).toBeDisabled();
        });
    });

    // ==========================================
    // function 邏輯
    // ==========================================
    describe('function 邏輯', () => {
        it('Email 格式驗證 — 無效格式應顯示錯誤訊息', async () => {
            const user = userEvent.setup();
            renderLoginPage();

            await user.type(screen.getByLabelText('電子郵件'), 'invalid-email');
            await user.type(screen.getByLabelText('密碼'), 'password1');
            await user.click(screen.getByRole('button', { name: '登入' }));

            expect(screen.getByText('請輸入有效的 Email 格式')).toBeInTheDocument();
        });

        it('密碼驗證 — 少於 8 字元應顯示錯誤訊息', async () => {
            const user = userEvent.setup();
            renderLoginPage();

            await user.type(screen.getByLabelText('電子郵件'), 'user@example.com');
            await user.type(screen.getByLabelText('密碼'), 'pass1');
            await user.click(screen.getByRole('button', { name: '登入' }));

            expect(screen.getByText('密碼必須至少 8 個字元')).toBeInTheDocument();
        });

        it('密碼驗證 — 缺少數字應顯示錯誤訊息', async () => {
            const user = userEvent.setup();
            renderLoginPage();

            await user.type(screen.getByLabelText('電子郵件'), 'user@example.com');
            await user.type(screen.getByLabelText('密碼'), 'abcdefgh');
            await user.click(screen.getByRole('button', { name: '登入' }));

            expect(screen.getByText('密碼必須包含英文字母和數字')).toBeInTheDocument();
        });

        it('密碼驗證 — 缺少英文字母應顯示錯誤訊息', async () => {
            const user = userEvent.setup();
            renderLoginPage();

            await user.type(screen.getByLabelText('電子郵件'), 'user@example.com');
            await user.type(screen.getByLabelText('密碼'), '12345678');
            await user.click(screen.getByRole('button', { name: '登入' }));

            expect(screen.getByText('密碼必須包含英文字母和數字')).toBeInTheDocument();
        });

        it('Email 與密碼皆無效時應同時顯示兩個錯誤訊息', async () => {
            const user = userEvent.setup();
            renderLoginPage();

            await user.type(screen.getByLabelText('電子郵件'), 'bad');
            await user.type(screen.getByLabelText('密碼'), '123');
            await user.click(screen.getByRole('button', { name: '登入' }));

            expect(screen.getByText('請輸入有效的 Email 格式')).toBeInTheDocument();
            expect(screen.getByText('密碼必須至少 8 個字元')).toBeInTheDocument();
        });

        it('authExpiredMessage 存在時應顯示在 error banner', () => {
            mockAuthValues.authExpiredMessage = '登入已過期，請重新登入';

            renderLoginPage();

            expect(screen.getByRole('alert')).toHaveTextContent('登入已過期，請重新登入');
            expect(mockClearAuthExpiredMessage).toHaveBeenCalled();
        });
    });

    // ==========================================
    // Mock API
    // ==========================================
    describe('Mock API', () => {
        it('登入成功應導向 /dashboard', async () => {
            mockLogin.mockResolvedValue(undefined);

            const user = userEvent.setup();
            renderLoginPage();

            await user.type(screen.getByLabelText('電子郵件'), 'user@example.com');
            await user.type(screen.getByLabelText('密碼'), 'password1');
            await user.click(screen.getByRole('button', { name: '登入' }));

            await waitFor(() => {
                expect(mockLogin).toHaveBeenCalledWith('user@example.com', 'password1');
                expect(mockNavigate).toHaveBeenCalledWith('/dashboard', { replace: true });
            });
        });

        it('登入失敗 — API 回傳錯誤訊息應顯示在 error banner', async () => {
            mockLogin.mockRejectedValue({
                response: { data: { message: '密碼錯誤' } },
            });

            const user = userEvent.setup();
            renderLoginPage();

            await user.type(screen.getByLabelText('電子郵件'), 'user@example.com');
            await user.type(screen.getByLabelText('密碼'), 'password1');
            await user.click(screen.getByRole('button', { name: '登入' }));

            await waitFor(() => {
                expect(screen.getByRole('alert')).toHaveTextContent('密碼錯誤');
            });
        });

        it('登入失敗 — 伺服器錯誤應顯示預設錯誤訊息', async () => {
            mockLogin.mockRejectedValue({
                response: { data: { message: '伺服器錯誤，請稍後再試' } },
            });

            const user = userEvent.setup();
            renderLoginPage();

            await user.type(screen.getByLabelText('電子郵件'), 'user@example.com');
            await user.type(screen.getByLabelText('密碼'), 'password1');
            await user.click(screen.getByRole('button', { name: '登入' }));

            await waitFor(() => {
                expect(screen.getByRole('alert')).toHaveTextContent('伺服器錯誤，請稍後再試');
            });
        });
    });

    // ==========================================
    // 驗證權限
    // ==========================================
    describe('驗證權限', () => {
        it('已登入用戶訪問登入頁應自動導向 /dashboard', () => {
            mockAuthValues.isAuthenticated = true;

            renderLoginPage();

            expect(mockNavigate).toHaveBeenCalledWith('/dashboard', { replace: true });
        });
    });
});
