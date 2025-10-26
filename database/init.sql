-- Supabase 数据库初始化脚本
-- 用于创建所有必要的表、索引和函数

-- =============================================================================
-- 1. 启用必要的扩展
-- =============================================================================
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================================================
-- 2. 创建用户表
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.users (
    user_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    open_id VARCHAR(100) UNIQUE NOT NULL,
    union_id VARCHAR(100),
    nickname VARCHAR(100),
    avatar_url TEXT,
    phone VARCHAR(20),
    email VARCHAR(100),
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'meter_reader', 'admin')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_users_open_id ON public.users(open_id);
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(role);

-- =============================================================================
-- 3. 创建户号表
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.accounts (
    account_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    account_no VARCHAR(50) UNIQUE NOT NULL,
    user_name VARCHAR(100) NOT NULL,
    address TEXT NOT NULL,
    meter_no VARCHAR(50),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_accounts_user_id ON public.accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_accounts_account_no ON public.accounts(account_no);
CREATE INDEX IF NOT EXISTS idx_accounts_status ON public.accounts(status);

-- =============================================================================
-- 4. 创建账单表
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.bills (
    bill_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    account_id UUID NOT NULL REFERENCES public.accounts(account_id) ON DELETE CASCADE,
    billing_period VARCHAR(20) NOT NULL,
    billing_date DATE NOT NULL,
    due_date DATE NOT NULL,
    previous_reading DECIMAL(10, 2) NOT NULL,
    current_reading DECIMAL(10, 2) NOT NULL,
    usage_amount DECIMAL(10, 2) NOT NULL,
    unit_price DECIMAL(10, 4) NOT NULL,
    water_fee DECIMAL(10, 2) NOT NULL,
    sewage_fee DECIMAL(10, 2) DEFAULT 0,
    other_fee DECIMAL(10, 2) DEFAULT 0,
    total_amount DECIMAL(10, 2) NOT NULL,
    status VARCHAR(20) DEFAULT 'unpaid' CHECK (status IN ('unpaid', 'paid', 'overdue', 'cancelled')),
    paid_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_bills_account_id ON public.bills(account_id);
CREATE INDEX IF NOT EXISTS idx_bills_status ON public.bills(status);
CREATE INDEX IF NOT EXISTS idx_bills_billing_date ON public.bills(billing_date DESC);

-- =============================================================================
-- 5. 创建缴费记录表
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.payment_records (
    payment_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    account_id UUID NOT NULL REFERENCES public.accounts(account_id) ON DELETE CASCADE,
    bill_id UUID NOT NULL REFERENCES public.bills(bill_id) ON DELETE CASCADE,
    amount DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('wechat', 'alipay', 'bank', 'cash')),
    payment_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    transaction_id VARCHAR(100),
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'success', 'failed', 'refunded')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_payments_account_id ON public.payment_records(account_id);
CREATE INDEX IF NOT EXISTS idx_payments_bill_id ON public.payment_records(bill_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON public.payment_records(status);
CREATE INDEX IF NOT EXISTS idx_payments_time ON public.payment_records(payment_time DESC);

-- =============================================================================
-- 6. 创建用水记录表
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.usage_records (
    record_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    account_id UUID NOT NULL REFERENCES public.accounts(account_id) ON DELETE CASCADE,
    usage_date DATE NOT NULL,
    usage_amount DECIMAL(10, 2) NOT NULL,
    meter_reading DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_usage_account_id ON public.usage_records(account_id);
CREATE INDEX IF NOT EXISTS idx_usage_date ON public.usage_records(usage_date DESC);

-- =============================================================================
-- 7. 创建营收记录表
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.revenue_records (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    date DATE NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    category VARCHAR(50) NOT NULL,
    description TEXT,
    tags TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_revenue_user_id ON public.revenue_records(user_id);
CREATE INDEX IF NOT EXISTS idx_revenue_date ON public.revenue_records(date DESC);
CREATE INDEX IF NOT EXISTS idx_revenue_category ON public.revenue_records(category);
CREATE INDEX IF NOT EXISTS idx_revenue_amount ON public.revenue_records(amount);

-- =============================================================================
-- 8. 创建通知表
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.notices (
    notice_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type VARCHAR(20) NOT NULL CHECK (type IN ('system', 'service', 'announcement', 'maintenance')),
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    publish_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    is_important BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_notices_type ON public.notices(type);
CREATE INDEX IF NOT EXISTS idx_notices_publish_time ON public.notices(publish_time DESC);

-- =============================================================================
-- 9. 创建消息表
-- =============================================================================
CREATE TABLE IF NOT EXISTS public.messages (
    message_id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.users(user_id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL CHECK (type IN ('system', 'bill', 'payment', 'business', 'notice')),
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    related_id UUID,
    is_read BOOLEAN DEFAULT FALSE,
    read_time TIMESTAMP WITH TIME ZONE,
    send_time TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_messages_user_id ON public.messages(user_id);
CREATE INDEX IF NOT EXISTS idx_messages_is_read ON public.messages(is_read);
CREATE INDEX IF NOT EXISTS idx_messages_send_time ON public.messages(send_time DESC);

-- =============================================================================
-- 10. 创建更新时间触发器函数
-- =============================================================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 为所有表添加更新时间触发器
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_accounts_updated_at BEFORE UPDATE ON public.accounts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bills_updated_at BEFORE UPDATE ON public.bills
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON public.payment_records
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_usage_updated_at BEFORE UPDATE ON public.usage_records
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_revenue_updated_at BEFORE UPDATE ON public.revenue_records
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_notices_updated_at BEFORE UPDATE ON public.notices
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_messages_updated_at BEFORE UPDATE ON public.messages
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =============================================================================
-- 11. 创建业务函数
-- =============================================================================

-- 设置默认户号函数
CREATE OR REPLACE FUNCTION set_default_account(p_user_id UUID, p_account_id UUID)
RETURNS VOID AS $$
BEGIN
    -- 将该用户的所有户号设为非默认
    UPDATE public.accounts
    SET is_default = FALSE
    WHERE user_id = p_user_id;
    
    -- 将指定户号设为默认
    UPDATE public.accounts
    SET is_default = TRUE
    WHERE account_id = p_account_id AND user_id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 标记所有消息已读函数
CREATE OR REPLACE FUNCTION mark_all_messages_read(p_user_id UUID)
RETURNS VOID AS $$
BEGIN
    UPDATE public.messages
    SET is_read = TRUE, read_time = NOW()
    WHERE user_id = p_user_id AND is_read = FALSE;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================================================
-- 12. 启用行级安全策略 (RLS)
-- =============================================================================

-- 用户表
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own data" ON public.users
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own data" ON public.users
    FOR UPDATE USING (auth.uid() = user_id);

-- 户号表
ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own accounts" ON public.accounts
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own accounts" ON public.accounts
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own accounts" ON public.accounts
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own accounts" ON public.accounts
    FOR DELETE USING (auth.uid() = user_id);

-- 账单表
ALTER TABLE public.bills ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own bills" ON public.bills
    FOR SELECT USING (
        account_id IN (
            SELECT account_id FROM public.accounts WHERE user_id = auth.uid()
        )
    );

-- 缴费记录表
ALTER TABLE public.payment_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own payments" ON public.payment_records
    FOR SELECT USING (
        account_id IN (
            SELECT account_id FROM public.accounts WHERE user_id = auth.uid()
        )
    );

-- 用水记录表
ALTER TABLE public.usage_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own usage" ON public.usage_records
    FOR SELECT USING (
        account_id IN (
            SELECT account_id FROM public.accounts WHERE user_id = auth.uid()
        )
    );

-- 营收记录表
ALTER TABLE public.revenue_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own revenue" ON public.revenue_records
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own revenue" ON public.revenue_records
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own revenue" ON public.revenue_records
    FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own revenue" ON public.revenue_records
    FOR DELETE USING (auth.uid() = user_id);

-- 通知表（所有人可读）
ALTER TABLE public.notices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view notices" ON public.notices
    FOR SELECT TO authenticated USING (true);

-- 消息表
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own messages" ON public.messages
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own messages" ON public.messages
    FOR UPDATE USING (auth.uid() = user_id);

-- =============================================================================
-- 13. 创建存储桶 (Storage Buckets)
-- =============================================================================

-- 创建上传文件存储桶
INSERT INTO storage.buckets (id, name, public)
VALUES ('uploads', 'uploads', true)
ON CONFLICT (id) DO NOTHING;

-- 设置存储桶策略
CREATE POLICY "Authenticated users can upload files" ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (bucket_id = 'uploads');

CREATE POLICY "Users can view uploaded files" ON storage.objects
    FOR SELECT TO authenticated
    USING (bucket_id = 'uploads');

CREATE POLICY "Users can delete own files" ON storage.objects
    FOR DELETE TO authenticated
    USING (bucket_id = 'uploads' AND auth.uid()::text = (storage.foldername(name))[1]);

-- =============================================================================
-- 14. 插入示例数据（可选）
-- =============================================================================

-- 插入示例通知
INSERT INTO public.notices (type, title, content, is_important)
VALUES 
    ('system', '系统维护通知', '系统将于本周六凌晨2:00-4:00进行维护，期间服务可能会暂时中断。', true),
    ('announcement', '欢迎使用', '欢迎使用 TinyPro 营收管理系统！', false)
ON CONFLICT DO NOTHING;

-- =============================================================================
-- 完成
-- =============================================================================
-- 数据库初始化完成！
-- 
-- 下一步：
-- 1. 在 Supabase Dashboard 中运行此 SQL 脚本
-- 2. 配置微信小程序的 Supabase 连接信息
-- 3. 创建 Edge Functions 用于微信登录等功能
-- 4. 测试 API 连接
-- =============================================================================

