import { Form } from "./fields"
import { useEffect, useState } from "react"
import { withQuery, replaceRoute } from "./routing"
import { useRemoteList, useRemoteItem } from "./useRemoteData"
import RemotePager from "./RemotePager"
import { parseServiceSearch, serviceSearchRoute } from "./serviceSearch"
import { Button, Badge } from "@figma/astraui"
import { InputField, TextareaField } from "./fields"
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Plus,
  Minus,
  MapPin,
  Phone,
  Mail,
  Clock,
  ShieldCheck,
  Settings,
  Headphones,
  CheckCircle,
  MessageCircle,
  Search,
  Wrench,
  Sparkles,
  Cpu,
  HardDrive,
  Monitor,
  Thermometer,
  Calendar,
} from "lucide-react"
import { useShop } from "./shop-context"
import { api } from "./service"
import { money, type Content } from "./data"
import { Breadcrumb, Empty, go, NavLink, NavigationButton, Title } from "./ui"

function PageIntro({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string
  title: string
  text: string
}) {
  return (
    <div className="content-intro">
      <span className="eyebrow">{eyebrow}</span>
      <h1>
        {title}
        <span className="heading-dot">.</span>
      </h1>
      <p>{text}</p>
    </div>
  )
}
function News({ id, route }: { id?: string; route: string }) {
  const { db, user, setAuth, act, busy } = useShop()
  const params = new URLSearchParams(route.split('?')[1])
  const [filter, setFilter] = useState(params.get('section') ?? "Tất cả")
  const [query, setQuery] = useState(params.get('q') ?? "")
  const [comment, setComment] = useState("")
  const [page, setPage] = useState(Number(params.get('page')??1))
  useEffect(()=>{const p=new URLSearchParams(route.split('?')[1]);setQuery(p.get('q')??'');setFilter(p.get('section')??'Tất cả');setPage(Number(p.get('page')??1))},[route])
  const commentPage = Number(params.get("commentPage") ?? 1)
  const setCommentPage = (commentPage: number) => go(withQuery(route, { commentPage: commentPage === 1 ? null : commentPage }))
  const remote = useRemoteList<Content>(
    "articles",
    { page, q: query, section: filter === "Tất cả" ? "" : filter },
    !id,
  )
  const articles = remote.items
  const detail = useRemoteItem<Content>("articles", id)
  const article = detail.item
  const comments = useRemoteList<Content>(
    "comments",
    { articleId: id, page: commentPage },
    Boolean(id),
  )
  if (id && !article)
    return (
      <Empty
        title={detail.error || "Đang tải bài viết…"}
        body={detail.error ? "Bài viết chưa được xuất bản hoặc đã bị gỡ." : "Đang tải nội dung mới nhất."}
        action={<NavLink to="/news">Quay lại tin công nghệ</NavLink>}
      />
    )
  if (article)
    return (
      <>
        <Breadcrumb name="Tin công nghệ" />
        <article className="article-detail">
          <Badge label={article.extra || "Tin công nghệ"} variant="brand" />
          <h1>
            {article.title}
          </h1>
          <p className="muted">
            TechZone Editorial ·{" "}
            {new Date(article.createdAt).toLocaleDateString("vi-VN")} ·{" "}
            {Math.max(1, Math.ceil(article.body.split(/\s+/).length / 200))}{" "}
            phút đọc
          </p>
          {article.image && (
            <img
              className="article-cover"
              src={article.image}
              alt={article.title}
            />
          )}
          {article.summary && <p className="prose article-summary">{article.summary}</p>}
          <div className="prose article-body">{article.body}</div>
          <div className="article-signoff">
            <ShieldCheck size={24} />
            <div>
              <strong>Đội ngũ TechZone</strong>
              <p className="muted">
                Chia sẻ kiến thức. Đồng hành cùng đam mê công nghệ.
              </p>
            </div>
          </div>
          <section className="comments-section">
            <Title>Bình luận & trao đổi</Title>
            {comments.items.map((c) => (
              <div className="comment" key={c.id}>
                <div>
                  <strong>{c.title}</strong>
                  <span className="muted">
                    {new Date(c.createdAt).toLocaleDateString("vi-VN")}
                  </span>
                </div>
                <p>{c.body}</p>
              </div>
            ))}
            <RemotePager
              pagination={comments.pagination}
              onPage={setCommentPage}
              queryKey="commentPage"
              loading={comments.loading}
              error={comments.error}
              onRetry={comments.retry}
            />
            {user ? (
              <Form validationAction={"comment"}
                className="form-stack"
                onSubmit={(e) => {
                  e.preventDefault()
                  void act(async () => {
                    await api.comment(article.id, comment)
                    setComment("")
                    setCommentPage(1)
                  }, "Bình luận của bạn đã được đăng.")
                }}
              >
                <TextareaField name="body"
                  label="Chia sẻ ý kiến của bạn"
                  required
                  value={comment}
                  onChange={setComment}
                  placeholder="Cùng thảo luận văn minh và hữu ích..."
                />
                <Button
                  type="submit"
                  disabled={busy}
                  iconStart={<MessageCircle size={16} />}
                >
                  Gửi bình luận
                </Button>
                <p className="fine">
                  Bình luận hiển thị ngay sau khi gửi. Vui lòng thảo luận văn minh; bình luận vi phạm có thể bị xóa.
                </p>
              </Form>
            ) : (
              <div className="comment-login">
                <p>Đăng nhập để tham gia thảo luận cùng cộng đồng TechZone.</p>
                <Button onClick={() => setAuth(true)}>
                  Đăng nhập để bình luận
                </Button>
              </div>
            )}
          </section>
        </article>
      </>
    )
  const shown = articles
  return (
    <>
      <Breadcrumb name="Tin công nghệ" />
      <PageIntro
        eyebrow="TECHZONE JOURNAL"
        title="Hiểu công nghệ. Chọn thông minh"
        text="Kiến thức, xu hướng và cảm hứng cho góc máy của bạn."
      />
      <div className="news-toolbar">
        <div className="tab-bar">
          {["Tất cả", ...db.articleSections].map((f) => (
            <Button
              variant="subtle"
              key={f}
              className={f === filter ? "selected" : ""}
              onClick={() => {
                setFilter(f)
                setPage(1)
                go(withQuery(route,{section:f==='Tất cả'?null:f,page:null}))
              }}
            >
              {f}
            </Button>
          ))}
        </div>
        <InputField name="q" maxLength={100}
          aria-label="Tìm bài viết"
          value={query}
          onChange={(value) => {
            setQuery(value)
            setPage(1)
            replaceRoute(withQuery(route,{q:value,page:null}))
          }}
          prefix={<Search size={16} />}
          placeholder="Tìm bài viết..."
        />
      </div>
      <div className="news-grid">
        {shown.map((a) => (
          <article key={a.id} className="news-card">
            <NavigationButton
              variant="subtle"
              className="news-image-button"
              to={`/news/${a.id}`}
            >
              {a.image && <img src={a.image} alt={a.title} loading="lazy" />}
            </NavigationButton>
            <div className="news-meta">
              <span>{a.extra}</span>
              <span>{new Date(a.createdAt).toLocaleDateString("vi-VN")}</span>
            </div>
            <h2><NavigationButton
              variant="subtle"
              className="news-title"
              to={`/news/${a.id}`}
            >
              {a.title}
            </NavigationButton></h2>
            <p className="news-excerpt">{a.summary || `${a.body.slice(0,130)}…`}</p>
            <NavLink to={`/news/${a.id}`}>
              Đọc bài viết <ArrowUpRight size={14} />
            </NavLink>
          </article>
        ))}
      </div>
      <RemotePager
        pagination={remote.pagination}
        onPage={page=>go(withQuery(route,{page}))}
        loading={remote.loading}
        error={remote.error}
        onRetry={remote.retry}
      />
      {!shown.length && !remote.loading && !remote.error && (
        <Empty
          title="Chưa có bài viết phù hợp"
          body="Hãy thử từ khóa khác hoặc quay lại sau."
        />
      )}
    </>
  )
}
function About() {
  const { db } = useShop()
  const presentation = db.presentation ?? {}
  const values = [ShieldCheck, Headphones, Settings].map((Icon,index) => {
    const prefix = `about-value-${index + 1}-`
    return { Icon, id: index + 1, enabled: presentation[prefix+'enabled'] === '1', title: presentation[prefix+'title'], text: presentation[prefix+'description'] }
  }).filter(value => value.enabled && (value.title || value.text))
  const published = db.content.company.filter((c) => c.status === "published")
  return (
    <>
      <Breadcrumb name="Về TechZone" />
      <PageIntro
        eyebrow="KHÔNG CHỈ LÀ LINH KIỆN"
        title={db.presentation?.['about-title'] || 'Thông tin giới thiệu đang cập nhật'}
        text={db.presentation?.['about-intro'] || ''}
      />
      <div className="about-layout">
        <div className="about-image">
          {db.presentation?.['about-image'] && <img src={db.presentation['about-image']} alt={db.presentation['about-title'] || 'Ảnh giới thiệu'} />}
          <span>BUILT FOR YOUR NEXT CHAPTER.</span>
        </div>
        <div className="form-stack">
          {published.map((c) => (
            <section className="surface prose" key={c.id}>
              {c.image && <img src={c.image} alt={c.title} style={{maxWidth:'100%',height:'auto'}} />}
              <h2 className="text-title">
                {c.title}
              </h2>
              <p>{c.body}</p>
              <p className="muted flex items-center gap-md">
                <MapPin size={18} />
                {c.extra}
              </p>
            </section>
          ))}
        </div>
      </div>
      {values.length > 0 && <div className="values-grid">
        {values.map(({ Icon, id, title, text }) => (
          <div className="surface value-card" key={id}>
            <Icon size={30} strokeWidth={1.4} />
            {title && <h2 className="text-heading">{title}</h2>}
            {text && <p className="muted">{text}</p>}
          </div>
        ))}
      </div>}
      <div className="content-cta">
        <h2>
          Cấu hình tiếp theo của bạn bắt đầu tại đây.
        </h2>
        <NavigationButton
          to={"/products"}
          iconEnd={<ArrowRight size={16} />}
        >
          Khám phá TechZone
        </NavigationButton>
      </div>
    </>
  )
}
function serviceIconFor(title: string) {
  const lower = title.toLowerCase()
  if (lower.includes("keo") || lower.includes("nhiệt")) return Thermometer
  if (lower.includes("vệ sinh") || lower.includes("bảo dưỡng")) return Sparkles
  if (lower.includes("lắp ráp") || lower.includes("tư vấn") || lower.includes("pc")) return Cpu
  if (lower.includes("linh kiện") || lower.includes("lắp đặt")) return HardDrive
  if (lower.includes("hệ điều hành") || lower.includes("windows") || lower.includes("cài đặt") || lower.includes("phần mềm")) return Monitor
  if (lower.includes("bảo hành") || lower.includes("kiểm tra")) return ShieldCheck
  return Wrench
}
function formatServiceCost(item: Content, pricing: boolean) {
  if (pricing) {
    const amount = Number(item.extra)
    if (Number.isFinite(amount) && amount > 0) return money(amount)
    if (item.priceLabel?.trim()) return item.priceLabel.trim()
    return "Liên hệ báo giá"
  }
  if (item.extra?.trim()) return item.extra.trim()
  const amount = Number(item.price)
  if (Number.isFinite(amount) && amount > 0) return money(amount)
  return "Liên hệ báo giá"
}
function Services({ pricing = false, route }: { pricing?: boolean; route: string }) {
  const search=parseServiceSearch(route)
  const [query,setQuery]=useState(search.query)
  const [error,setError]=useState("")
  const remote=useRemoteList<Content>(pricing?"pricing":"services",{q:search.query,page:search.page,perPage:12},!search.error)
  const loaded=!remote.loading && !remote.error && !search.error
  return (
    <>
      <Breadcrumb name={pricing ? "Bảng giá dịch vụ" : "Dịch vụ"} />
      <PageIntro
        eyebrow="TECHZONE CARE"
        title={
          pricing
            ? "Bảng giá dịch vụ minh bạch"
            : "Máy tính của bạn đang gặp vấn đề gì?"
        }
        text={
          pricing
            ? "Chi phí rõ ràng từ đầu. Kỹ thuật viên kiểm tra và báo giá trước khi thực hiện."
            : "Chọn dịch vụ phù hợp với tình trạng máy của bạn — TechZone hỗ trợ nhanh chóng, đúng nhu cầu."
        }
      />
      <Form validationAction={""} className="surface service-search" onSubmit={event=>{
        event.preventDefault()
        if([...query.trim()].length>100){setError("Từ khóa tối đa 100 ký tự.");return}
        setError("")
        const next=serviceSearchRoute(pricing,query)
        if(next===route)remote.retry();else go(next)
      }}>
        <InputField name="q" label="Tìm dịch vụ theo tên hoặc mô tả" value={query} maxLength={100} onChange={value=>{setQuery(value);setError("")}} prefix={<Search size={16} />} placeholder="Ví dụ: vệ sinh, thay keo, nâng cấp, cài Windows..." />
        <Button type="submit">Tìm kiếm</Button>
        {search.query && <Button type="button" variant="neutral" onClick={()=>{setQuery("");setError("");const next=serviceSearchRoute(pricing,"");if(route===next)remote.retry();else go(next)}}>Xóa bộ lọc</Button>}
      </Form>
      {(error||search.error)&&<p role="alert" className="form-error">{error||search.error}</p>}
      {remote.loading&&!search.error&&<p role="status" className="muted">Đang tải danh sách dịch vụ…</p>}
      {remote.error&&!search.error&&<div role="alert" className="surface"><p>{remote.error}</p><Button variant="neutral" onClick={remote.retry}>Thử lại</Button></div>}
      {loaded&&search.query&&<p role="status" className="muted">{remote.pagination.total} dịch vụ cho “{search.query}”</p>}
      {loaded&&!remote.items.length&&<Empty title="Không tìm thấy dịch vụ phù hợp" body="Hãy thử từ khóa khác hoặc liên hệ trực tiếp để được tư vấn." action={<NavigationButton to="/contact">Liên hệ kỹ thuật</NavigationButton>} />}
      {loaded&&remote.items.length>0&&(pricing ? (
        <div className="surface price-list">
          <div className="pricing-row pricing-head">
            <strong>Dịch vụ</strong>
            <strong>Chi phí tham khảo</strong>
            <strong className="pricing-action-head">Thao tác</strong>
          </div>
          {remote.items.map((p) => {
            const Icon = serviceIconFor(p.title)
            return (
              <div className="pricing-row" key={p.id}>
                <div className="pricing-service-info">
                  <span className="service-icon service-icon-sm"><Icon size={18} strokeWidth={1.7} /></span>
                  <div>
                    <strong>{p.title}</strong>
                    <p className="muted">{p.body}</p>
                  </div>
                </div>
                <strong className="pricing-cost">
                  {formatServiceCost(p, true)}
                </strong>
                <div className="pricing-action">
                  <NavigationButton variant="neutral" size="small" to="/contact" iconStart={<Calendar size={14} />}>
                    Đặt lịch
                  </NavigationButton>
                </div>
              </div>
            )
          })}
          <p className="fine">
            Giá dịch vụ chưa bao gồm linh kiện và bản quyền phần mềm (nếu có).
            Chi phí cuối cùng được xác nhận sau khi kiểm tra thực tế.
          </p>
        </div>
      ) : (
        <div className="services-grid">
          {remote.items.map((s) => {
            const Icon = serviceIconFor(s.title)
            return (
              <article className="surface service-card" key={s.id}>
                <span className="service-icon">
                  <Icon size={24} strokeWidth={1.7} />
                </span>
                <h2 className="text-heading">
                  {s.title}
                </h2>
                <p className="muted">{s.body}</p>
                <div className="service-card-footer">
                  <strong className="service-price">{formatServiceCost(s, false)}</strong>
                  <NavigationButton size="small" to="/contact" iconEnd={<ArrowRight size={14} />}>
                    Đặt lịch ngay
                  </NavigationButton>
                </div>
              </article>
            )
          })}
        </div>
      ))}
      {loaded&&remote.pagination.totalPages>1&&<RemotePager pagination={remote.pagination} onPage={page=>go(serviceSearchRoute(pricing,search.query,page))} />}
      <div className="content-cta">
        <div>
          <h2>
            Máy của bạn cần được kiểm tra trực tiếp?
          </h2>
          <p className="muted">
            Gửi yêu cầu, kỹ thuật viên TechZone sẽ liên hệ tư vấn và hẹn lịch phù hợp.
          </p>
        </div>
        <NavigationButton to={"/contact"}>
          Liên hệ đặt lịch <ArrowRight size={16} />
        </NavigationButton>
      </div>
      {!pricing ? (
        <NavLink to="/pricing" className="service-pricing-link">
          Xem bảng giá dịch vụ chi tiết <ArrowRight size={16} />
        </NavLink>
      ) : (
        <NavLink to="/services" className="service-pricing-link">
          Xem danh sách dịch vụ kỹ thuật <ArrowRight size={16} />
        </NavLink>
      )}
    </>
  )
}
function FAQ({route}:{route:string}) {
  const [open, setOpen] = useState<string | null>(null)
  const params = new URLSearchParams(route.split('?')[1])
  const [query, setQuery] = useState(params.get('q')??'')
  const [page, setPage] = useState(Number(params.get('page')??1))
  useEffect(()=>{const p=new URLSearchParams(route.split('?')[1]);setQuery(p.get('q')??'');setPage(Number(p.get('page')??1))},[route])
  const remote = useRemoteList<Content>("faqs", { q: query, page })
  const faqs = remote.items
  return (
    <>
      <Breadcrumb name="Câu hỏi thường gặp" />
      <PageIntro
        eyebrow="CHÚNG TÔI CÓ THỂ GIÚP GÌ?"
        title="Một câu hỏi. Một lời giải đáp"
        text="Những điều bạn cần biết trước, trong và sau khi mua hàng tại TechZone."
      />
      <div className="faq-wrap">
        <InputField name="q" maxLength={100}
          aria-label="Tìm câu hỏi"
          value={query}
          onChange={(value) => {
            setQuery(value)
            setPage(1)
            replaceRoute(withQuery(route,{q:value,page:null}))
          }}
          prefix={<Search size={17} />}
          placeholder="Tìm câu trả lời của bạn..."
        />
        {faqs.map((f) => (
          <section
            className={`faq-item ${open === f.id ? "open" : ""}`}
            key={f.id}
          >
            <h2><Button
              variant="subtle"
              aria-expanded={open === f.id}
              aria-controls={`faq-answer-${f.id}`}
              onClick={() => setOpen(open === f.id ? null : f.id)}
              iconEnd={open === f.id ? <Minus size={19} /> : <Plus size={19} />}
            >
              {f.title}
            </Button></h2>
            <p id={`faq-answer-${f.id}`} hidden={open !== f.id}>{f.body}</p>
          </section>
        ))}
        <RemotePager
          pagination={remote.pagination}
          onPage={page=>go(withQuery(route,{page}))}
          loading={remote.loading}
          error={remote.error}
          onRetry={remote.retry}
        />
        {!faqs.length && !remote.loading && !remote.error && (
          <Empty
            title="Chưa tìm thấy câu trả lời"
            body="Hãy thử từ khóa khác hoặc liên hệ để được hỗ trợ."
          />
        )}
        <div className="content-cta">
          <p>Chưa tìm thấy câu trả lời bạn cần?</p>
          <NavigationButton to={"/contact"}>
            Liên hệ hỗ trợ <ArrowRight size={16} />
          </NavigationButton>
        </div>
      </div>
    </>
  )
}
function Contact() {
  const { db, user, act, busy } = useShop()
  const [name, setName] = useState(user?.name ?? "")
  const [email, setEmail] = useState(user?.email ?? "")
  const [body, setBody] = useState("")
  const [sent, setSent] = useState(false)
  const setting = (id: string, fallback: string) =>
    db.presentation?.[id] || fallback
  return (
    <>
      <Breadcrumb name="Liên hệ" />
      <PageIntro
        eyebrow="CHÚNG TÔI LUÔN LẮNG NGHE"
        title="Cùng bắt đầu một cuộc trò chuyện"
        text="Cần tư vấn cấu hình, hỗ trợ đơn hàng hay chia sẻ góp ý? TechZone luôn ở đây."
      />
      <div className="contact-layout">
        <section className="contact-info">
          <h2 className="text-title">
            Kết nối với TechZone
          </h2>
          {[
            {
              icon: MapPin,
              title: "Ghé thăm cửa hàng",
              text:
                db.presentation?.['setting-address'] || "Địa chỉ đang được cập nhật",
            },
            {
              icon: Phone,
              title: "Gọi cho chúng tôi",
              text: setting("setting-phone", "Chưa cập nhật"),
            },
            {
              icon: Mail,
              title: "Email hỗ trợ",
              text: setting("setting-email", "Chưa cập nhật"),
            },
            {
              icon: Clock,
              title: "Thời gian làm việc",
              text: setting("setting-hours", "Chưa cập nhật"),
            },
          ].map(({ icon: Icon, title, text }) => (
            <div className="contact-info-item" key={title}>
              <span>
                <Icon size={22} strokeWidth={1.5} />
              </span>
              <div>
                <strong>{title}</strong>
                <p>{text}</p>
              </div>
            </div>
          ))}
          <div className="contact-note">
            <ShieldCheck size={22} />
            <p>
              Thông tin được gửi tới cửa hàng và lưu trên máy chủ để xử lý yêu
              cầu. Không có email thực tế được gửi.
            </p>
          </div>
        </section>
        <section className="surface">
          {sent ? (
            <div className="empty">
              <CheckCircle size={48} />
              <h2 className="text-title">
                Đã tiếp nhận lời nhắn của bạn
              </h2>
              <p className="muted">
                Yêu cầu đã có trong mục Liên hệ của trang quản trị.
              </p>
              <Button
                variant="neutral"
                onClick={() => {
                  setSent(false)
                  setBody("")
                }}
              >
                Gửi lời nhắn khác
              </Button>
            </div>
          ) : (
            <Form validationAction={"contact"}
              className="form-stack"
              onSubmit={(e) => {
                e.preventDefault()
                void act(async () => {
                  await api.contact(name, email, body)
                  setSent(true)
                }, "Đã gửi yêu cầu liên hệ.")
              }}
            >
              <h2 className="text-heading">
                Gửi lời nhắn cho chúng tôi
              </h2>
              <InputField name="name"
                label="Họ và tên"
                required
                value={name}
                onChange={setName}
                placeholder="Nhập họ tên của bạn"
              />
              <InputField name="email"
                label="Email liên hệ"
                required
                type="email"
                value={email}
                onChange={setEmail}
                placeholder="ban@example.com"
              />
              <TextareaField name="body"
                label="TechZone có thể giúp gì cho bạn?"
                required
                minLength={10}
                rows={5}
                value={body}
                onChange={setBody}
                placeholder="Mô tả nhu cầu tư vấn, yêu cầu hỗ trợ hoặc góp ý của bạn..."
              />
              <Button
                type="submit"
                disabled={busy}
                iconEnd={<ArrowRight size={16} />}
              >
                {busy ? "Đang gửi..." : "Gửi lời nhắn"}
              </Button>
            </Form>
          )}
        </section>
      </div>
    </>
  )
}
function Policies() {
  const { db } = useShop()
  return (
    <>
      <Breadcrumb name="Chính sách & điều khoản" />
      <PageIntro
        eyebrow="MINH BẠCH TỪ ĐẦU"
        title="An tâm trong từng lựa chọn"
        text="Các thông tin cần biết khi trải nghiệm TechZone."
      />
      <div className="surface prose policy-content">
        <h2 className="text-title">
          Giao hàng & thanh toán
        </h2>
        <p>
          TechZone hỗ trợ giao hàng toàn quốc và thanh toán COD. Phí giao hàng
          mặc định {money(db.shipping.fee)}, miễn phí cho giá trị sau giảm giá
          từ {money(db.shipping.freeFrom)}. Phí chính xác hiển thị tại bước
          thanh toán.
        </p>
        <h2 className="text-title">
          Bảo hành & đổi trả
        </h2>
        <p>
          Sản phẩm được bảo hành theo chính sách của hãng. Hỗ trợ đổi sản phẩm
          lỗi kỹ thuật trong 7 ngày sau khi kiểm tra. Vui lòng giữ hóa đơn, tem
          và số serial. Không áp dụng cho sản phẩm hư hỏng do tác động vật lý,
          vào nước hoặc sửa chữa trái phép.
        </p>
        <h2 className="text-title">
          Hủy đơn hàng
        </h2>
        <p>
          Vui lòng liên hệ cửa hàng khi cần hủy đơn. Quản trị viên xác nhận hủy
          trước khi giao hàng. Đơn đã giao cho vận chuyển cần liên hệ hỗ trợ.
          Hủy đơn hợp lệ hoàn lại tồn kho đúng một lần.
        </p>
        <h2 className="text-title">
          Quyền riêng tư
        </h2>
        <p>
          Thông tin tài khoản, đơn hàng và liên hệ được lưu để cung cấp dịch vụ.
          Mật khẩu được băm; phiên đăng nhập được bảo vệ bằng cookie. Liên hệ
          cửa hàng để được hỗ trợ về dữ liệu cá nhân.
        </p>
      </div>
    </>
  )
}
export default function ContentPages({ route }: { route: string }) {
  const path = route.split("?")[0]
  let content
  if (path === "/news" || path.startsWith("/news/"))
    content = (
      <News
        key={path}
        id={path.startsWith("/news/") ? path.slice(6) : undefined}
        route={route}
      />
    )
  else if (path === "/about") content = <About />
  else if (path === "/services") content = <Services key={route} route={route} />
  else if (path === "/pricing") content = <Services key={route} route={route} pricing />
  else if (path === "/faq") content = <FAQ route={route} />
  else if (path === "/contact") content = <Contact />
  else if (path === "/policies") content = <Policies />
  else
    content = (
      <Empty
        title="Trang không tồn tại"
        body="Hãy quay về trang chủ để tiếp tục khám phá TechZone."
        action={<NavigationButton to={"/"}>Về trang chủ</NavigationButton>}
      />
    )
  return <main className="container page content-page">{content}</main>
}
