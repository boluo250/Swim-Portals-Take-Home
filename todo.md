# Swim Portals 开发任务清单

核心目标：用 Next.js + Supabase 构建家长端和教练端两个门户，并把安全边界放在数据库层。身份映射采用 `portal_profiles` 表；所有写操作通过 `SECURITY DEFINER` RPC 收口；RLS 负责数据隔离。

说明：`[x]` 表示仓库里的代码/SQL/文档已经完成；仍未勾选的是需要在真实 Supabase 项目里执行或验证的外部步骤。

---

## 阶段 0：确认 starter 文件

- [x] 确认项目内存在 starter SQL：
  - [x] `supabase/migrations/0001_init.sql`
  - [x] `supabase/seed.sql`
- [x] 原始 starter SQL 未随作业提供，因此根据 `schema-excerpt.md` 重建最小兼容 schema 与 seed，并在 README 中说明。
- [x] 将作业材料整理到仓库内：
  - [x] `docs/schema-excerpt.md`
  - [x] `README.md`

---

## 阶段 1：数据库、认证与安全模型

### 1.1 初始化数据库

- [x] 提供 `supabase/migrations/0001_init.sql` 创建六张基础表：
  - [x] `families`
  - [x] `contacts`
  - [x] `learners`
  - [x] `trials`
  - [x] `pools`
  - [x] `coaches`
- [x] 提供 `supabase/seed.sql` 导入多国家种子数据。
- [x] 提供 `supabase/auth_users.sql` 作为本地创建测试用户的可选脚本。
- [ ] 在目标 Supabase 项目中创建并确认四个测试用户，密码均为 `swimtest123`：
  - [ ] `parent.tan@example.com` -> Tan Family
  - [ ] `parent.lim@example.com` -> Lim Family
  - [ ] `coach.don@example.com` -> Coach Don
  - [ ] `coach.ben@example.com` -> Coach Ben

### 1.2 新增登录身份映射表

- [x] 新建迁移：`supabase/migrations/0002_portal_profiles.sql`。
- [x] 创建 `public.portal_profiles`，把 `auth.users.id` 映射到唯一 family 或 coach。
- [x] 提供 `supabase/portal_profiles_seed.sql` 为四个测试账号插入映射数据。
- [x] 不使用 `auth.users.user_metadata` 作为 RLS 权限依据；metadata 可以用于 UI 展示，但不是安全边界。
- [ ] 在目标 Supabase 项目创建 Auth users 后运行 `supabase/portal_profiles_seed.sql`。

### 1.3 开启 RLS

- [x] 新建迁移：`supabase/migrations/0003_rls_policies.sql`。
- [x] 对所有业务表开启 RLS：
  - [x] `families`
  - [x] `contacts`
  - [x] `learners`
  - [x] `trials`
  - [x] `pools`
  - [x] `coaches`
  - [x] `portal_profiles`
- [x] 默认不开放匿名访问。
- [x] `portal_profiles` 策略：
  - [x] 登录用户只能 `SELECT` 自己的 profile。
  - [x] 客户端不能自行 `INSERT/UPDATE/DELETE` profile。

### 1.4 家长 RLS 策略

- [x] `families`: parent 只能 `SELECT` 自己的 `family_id`。
- [x] `contacts`: parent 只能 `SELECT` 自己 family 下的 contacts。
- [x] `learners`: parent 只能 `SELECT` 自己 family 下的 learners。
- [x] `trials`: parent 只能 `SELECT` 自己 family 下的 trials。
- [x] `pools`: parent 只能 `SELECT` 自己 trials 中涉及到的 pools。
- [x] `coaches`: parent 只能 `SELECT` 自己 trials 中涉及到的 coaches。

### 1.5 教练 RLS 策略

- [x] `coaches`: coach 只能 `SELECT` 自己的 coach row。
- [x] `trials`: coach 只能 `SELECT` 分配给自己的 trials。
- [x] `learners`: coach 只能 `SELECT` 出现在自己 trials 中的 learners。
- [x] `pools`: coach 只能 `SELECT` 自己 trials 中涉及到的 pools。
- [x] `families` / `contacts`: coach 默认不开放读取；当前作业不需要。
- [x] 所有 coach 查询都要避免跨国家泄漏，通过 `portal_profiles.country` 与 `coaches.country` / `pools.country` / trial 关联关系校验。

---

## 阶段 2：写操作通过 RPC 收口

普通客户端不直接 `UPDATE learners`。原因：Postgres 表级 RLS 很难可靠表达“coach 只能改 `learner_level` 字段，parent 只能改 `learner_name` 字段”。用 RPC 能把权限校验和字段更新收在数据库事务里。

### 2.1 家长改学员姓名

- [x] 新建迁移：`supabase/migrations/0004_portal_rpcs.sql`。
- [x] 创建 `public.rename_learner(p_learner_id bigint, p_learner_name text)`：
  - [x] `security definer`
  - [x] `set search_path = public`
  - [x] 校验 `auth.uid()` 是 parent。
  - [x] 校验 learner 属于该 parent 的 `family_id`。
  - [x] 校验名字非空，长度合理。
  - [x] 更新 `learners.learner_name`。
  - [x] 同步更新该 learner 的所有 `trials.learner_name`。
  - [x] 返回更新后的 learner。
- [x] 只授予 `authenticated` 执行权限。
- [x] 撤销不必要的 public 执行权限。

### 2.2 教练设置学员级别

- [x] 创建 `public.set_learner_level(p_learner_id bigint, p_learner_level text)`：
  - [x] `security definer`
  - [x] `set search_path = public`
  - [x] 校验 `auth.uid()` 是 coach。
  - [x] 校验 learner 出现在该 coach 的 trials 中。
  - [x] 校验 coach 与 learner/trial 没有跨国家访问。
  - [x] 只更新 `learners.learner_level`。
  - [x] 返回更新后的 learner。
- [x] 只授予 `authenticated` 执行权限。
- [x] 撤销不必要的 public 执行权限。

### 2.3 表级写权限

- [x] 不给 `authenticated` 用户直接更新 `learners`。
- [x] 不给客户端直接更新 `trials`。
- [x] 两个指定写操作全部走 RPC。

---

## 阶段 3：Next.js 项目与 Supabase 客户端

- [x] 初始化 Next.js App Router 项目。
- [x] 安装依赖：
  - [x] `@supabase/supabase-js`
  - [x] `@supabase/ssr`
- [x] 创建 `.env.example`：
  - [x] `NEXT_PUBLIC_SUPABASE_URL`
  - [x] `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- [x] 创建 Supabase helper：
  - [x] `lib/supabase/client.ts`
  - [x] `lib/supabase/server.ts`
- [x] 创建 `middleware.ts`：
  - [x] 未登录用户跳转 `/login`。
  - [x] 登录后根据 `portal_profiles.role` 引导到 `/parent` 或 `/coach`。
  - [x] 注意：middleware 只负责 UX 和路由便利，真正权限依赖 RLS/RPC。

---

## 阶段 4：家长端门户

- [x] 建立 `/parent` 页面。
- [x] 查询当前登录 parent 的家庭数据：
  - [x] learners：姓名、年龄、级别、资格状态、试课状态。
  - [x] trials：日期、星期、时间段、泳池、教练。
- [x] 实现响应式布局。
- [x] 实现真实状态：
  - [x] loading
  - [x] empty
  - [x] error
- [x] 实现“修改学员姓名”表单：
  - [x] 调用 `rpc('rename_learner')`。
  - [x] 成功后刷新数据。
  - [x] 显示提交中、成功、失败状态。

---

## 阶段 5：教练端门户

- [x] 建立 `/coach` 页面。
- [x] 查询当前登录 coach 的 trials。
- [x] 按日期和泳池分组显示：
  - [x] learner name
  - [x] learner level
  - [x] timeslot
- [x] 实现响应式布局。
- [x] 实现真实状态：
  - [x] loading
  - [x] empty
  - [x] error
- [x] 实现“设置/调整学员级别”控件：
  - [x] 调用 `rpc('set_learner_level')`。
  - [x] 成功后刷新数据。
  - [x] 显示提交中、成功、失败状态。

---

## 阶段 6：测试

### 6.1 RLS 隔离测试

- [x] `parent.tan@example.com` 只能看到 Tan Family。
- [x] `parent.tan@example.com` 看不到 Lim Family 的 learners/trials。
- [x] `parent.lim@example.com` 看不到 Tan Family 的 learners/trials。
- [x] `coach.don@example.com` 只能看到 Don 的 trials。
- [x] `coach.don@example.com` 看不到 Ben 的 trials。
- [x] coach 看不到不需要的 families/contacts。
- [ ] 在配置真实 Supabase 环境变量后执行非 skip 集成测试。

### 6.2 RPC 权限测试

- [x] parent 可以调用 `rename_learner` 修改自己 family 的 learner。
- [x] parent 不能修改其他 family 的 learner。
- [x] parent 改名后，`learners.learner_name` 与 `trials.learner_name` 保持一致。
- [x] coach 可以调用 `set_learner_level` 修改自己 trials 中 learner 的 level。
- [x] coach 不能修改不属于自己 trials 的 learner level。
- [x] parent 不能调用 `set_learner_level`。
- [x] coach 不能调用 `rename_learner`。
- [ ] 在配置真实 Supabase 环境变量后执行非 skip 集成测试。

### 6.3 前端基础测试

- [x] 登录后按角色跳转正确。
- [x] parent 页面能渲染 learner 和 trial 信息。
- [x] coach 页面能按日期和泳池分组渲染 trials。
- [x] loading/empty/error 状态有可验证的 UI。
- [x] `npm run build` 通过。

---

## 阶段 7：README 与交付

- [x] 完善 setup 步骤。
- [x] 填写 `How I linked logins to families/coaches`：
  - [x] 说明使用 `portal_profiles`。
  - [x] 说明每个 auth user 只能绑定一个 family 或 coach。
  - [x] 说明不信任前端路由作为安全边界。
- [x] 填写 `Key tradeoffs I made, and why`：
  - [x] 选择映射表而不是 user metadata。
  - [x] 选择 RPC 而不是直接开放 `UPDATE learners`。
  - [x] 选择小范围 UI，优先保证隔离和一致性。
- [x] 填写 `What I deliberately left out, and what I'd do with more time`：
  - [x] 不做 admin portal。
  - [x] 不做 billing/payment/enrollment。
  - [x] 不做 AI/chat/Airtable sync。
  - [x] 更多时间会补更完整的 E2E 和审计日志。
- [x] 最终检查：
  - [x] 没有 service role key 泄漏到客户端。
  - [x] 没有绕过 RLS 的前端查询。
  - [x] 两个写操作都通过 RPC。
  - [x] README 诚实说明时间范围和取舍。
