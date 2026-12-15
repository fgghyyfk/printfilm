import { createBrowserRouter, RouterProvider, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { lazy, Suspense, useLayoutEffect, useSyncExternalStore } from 'react'
import DialogHost from './components/ui/DialogHost'
import BillingAlertHost from './components/billing/BillingAlertHost'
import MyTasks from './components/MyTasks'
import { DramaGenQueuePanel } from './components/drama/DramaGenQueuePanel'
import AuthPage from './pages/AuthPage'
import HomePage from './pages/HomePage'
import RequireAuth from './pages/drama/RequireAuth'
import { setWorkspaceTeam, subscribeWorkspace, workspaceScope } from './features/teams/workspaceScope'
import { TeamPreviewProvider } from './features/teams/TeamPreviewContext'
import './styles/printfilm.css'
import './App.css'
import './styles/themes/studio.css'
import './styles/themes/daylight.css'
import DocumentTitle from './components/layout/DocumentTitle'

/* 除首页与登录页外，页面按路由拆包，首屏只下载需要的代码 */
const HistoryPage = lazy(() => import('./pages/HistoryPage'))
const GenerationPage = lazy(() => import('./pages/GenerationPage'))
const GenerationTasksPage = lazy(() => import('./pages/GenerationTasksPage'))
const HelpPage = lazy(() => import('./pages/HelpPage'))
const CliStudioPage = lazy(() => import('./pages/CliStudioPage'))
const PrivacyPage = lazy(() => import('./pages/LegalDocPage').then((mod) => ({ default: mod.PrivacyPage })))
const TermsPage = lazy(() => import('./pages/LegalDocPage').then((mod) => ({ default: mod.TermsPage })))
const ContactPage = lazy(() => import('./pages/ContactPage'))
const SettingsPage = lazy(() => import('./pages/SettingsPage'))
const PricingPage = lazy(() => import('./pages/PricingPage'))
const StudioPage = lazy(() => import('./pages/StudioPage'))
const TemplatesPage = lazy(() => import('./pages/TemplatesPage'))
const CreateProjectPage = lazy(() => import('./pages/studio/CreateProjectPage'))
const ThreejsStudioPage = lazy(() => import('./pages/studio/ThreejsStudioPage'))
const MathShowcasePage = lazy(() => import('./pages/studio/math/MathShowcasePage'))
const CreationSessionEditorBridge = lazy(() => import('./pages/studio/CreationSessionEditorBridge'))
const StyleConfigPage = lazy(() => import('./pages/studio/StyleConfigPage'))
const StoryboardPage = lazy(() => import('./pages/studio/StoryboardPage'))
const EditorPage = lazy(() => import('./pages/studio/EditorPage'))
const DramaListPage = lazy(() => import('./pages/drama/DramaListPage'))
const CanvasListPage = lazy(() => import('./pages/drama/CanvasListPage'))
const AssetLibraryPage = lazy(() => import('./pages/drama/AssetLibraryPage'))
const ProjectWorkspacePage = lazy(() => import('./pages/drama/ProjectWorkspacePage'))
const EpisodeEditPage = lazy(() => import('./pages/drama/EpisodeEditPage'))
const EpisodesPage = lazy(() => import('./pages/drama/EpisodesPage'))
const CanvasPage = lazy(() => import('./pages/drama/canvas/CanvasPage'))
const EpisodeStoryboardPage = lazy(() => import('./pages/drama/episodeCanvas/EpisodeStoryboardPage'))
const TeamInvitationPage = lazy(() => import('./features/teams/TeamInvitationPage'))
const TeamPage = lazy(() => import('./features/teams/TeamPage'))
const DaihuoPage = lazy(() => import('./pages/DaihuoPage'))
const EcomStudioPage = lazy(() => import('./pages/EcomStudioPage'))
const Marketplace = lazy(() => import('./features/marketplace/Marketplace'))
/* 电商工作台（批量任务底座：精修/风格复刻/SKU 替换/外部图翻译/买家秀/带货视频） */
const EcomHubPage = lazy(() => import('./pages/ecom/EcomHubPage'))
const EcomVideoPage = lazy(() => import('./pages/ecom/EcomVideoPage'))
const RefinePage = lazy(() => import('./pages/ecom/RefinePage'))
const StylePage = lazy(() => import('./pages/ecom/StylePage'))
const SkuPage = lazy(() => import('./pages/ecom/SkuPage'))
const TranslatePage = lazy(() => import('./pages/ecom/TranslatePage'))
const BuyerShowPage = lazy(() => import('./pages/ecom/BuyerShowPage'))

/** 页面代码加载中的占位 */
function PageFallback() {
  return <div className="pf-page-loading" role="status" aria-live="polite"><span className="pf-page-loading-dot" />加载中…</div>
}


/** 生成队列支持个人和团队空间，余额引导仅在个人业务空间展示。 */
function PersonalBusinessOverlays() {
  const { pathname } = useLocation()
  const teamId = useSyncExternalStore(subscribeWorkspace, () => workspaceScope.teamId)
  useLayoutEffect(() => { if (!/^\/teams\/\d+/.test(pathname) && !/^\/drama\/projects\/\d+/.test(pathname)) setWorkspaceTeam(null) }, [pathname])
  const personal = teamId === null && pathname !== '/teams' && !pathname.startsWith('/teams/') && pathname !== '/team-invitations'
  return <><DramaGenQueuePanel />{personal && <BillingAlertHost />}</>
}

/** 用户端路由及全局交互宿主，团队界面使用真实认证服务。 */
/** 旧套图地址重定向到商品带货，保留 ?id= 等查询参数 */
function ToDaihuo() {
  const { search } = useLocation()
  return <Navigate to={`/daihuo${search}`} replace />
}

function AppRoutes() {
  return (
    <>
      <Suspense fallback={<PageFallback />}>
      <Routes>
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/help" element={<HelpPage />} />
        <Route path="/terms" element={<TermsPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/marketplace/*" element={<RequireAuth><Suspense fallback={<p>正在加载作品与招募…</p>}><Marketplace /></Suspense></RequireAuth>} />
        <Route path="/" element={<RequireAuth><HomePage /></RequireAuth>} />
        <Route path="/templates" element={<RequireAuth><TemplatesPage /></RequireAuth>} />
        <Route path="/tools/video" element={<RequireAuth><GenerationPage kind="video" /></RequireAuth>} />
        <Route path="/tools/image" element={<RequireAuth><GenerationPage kind="image" /></RequireAuth>} />
        <Route path="/daihuo" element={<RequireAuth><DaihuoPage /></RequireAuth>} />
        <Route path="/ecom" element={<RequireAuth><EcomStudioPage /></RequireAuth>} />
        <Route path="/ecom/workbench" element={<RequireAuth><EcomHubPage /></RequireAuth>} />
        <Route path="/ecom/video" element={<RequireAuth><EcomVideoPage /></RequireAuth>} />
        <Route path="/ecom/refine" element={<RequireAuth><RefinePage /></RequireAuth>} />
        <Route path="/ecom/sku" element={<RequireAuth><SkuPage /></RequireAuth>} />
        <Route path="/ecom/translate" element={<RequireAuth><TranslatePage /></RequireAuth>} />
        <Route path="/ecom/style" element={<RequireAuth><StylePage /></RequireAuth>} />
        <Route path="/ecom/buyer-show" element={<RequireAuth><BuyerShowPage /></RequireAuth>} />
        <Route path="/tools/ecom-set" element={<RequireAuth><ToDaihuo /></RequireAuth>} />
        <Route path="/tools/ecomset" element={<RequireAuth><ToDaihuo /></RequireAuth>} />
        <Route path="/tools/audio" element={<RequireAuth><GenerationPage kind="audio" /></RequireAuth>} />
        <Route path="/tasks" element={<RequireAuth><GenerationTasksPage /></RequireAuth>} />
        <Route path="/assets" element={<RequireAuth><AssetLibraryPage /></RequireAuth>} />
        <Route path="/cli" element={<RequireAuth><CliStudioPage /></RequireAuth>} />
        <Route path="/settings" element={<RequireAuth><SettingsPage /></RequireAuth>} />
        <Route path="/teams" element={<RequireAuth><TeamPage /></RequireAuth>} />
        <Route path="/teams/join" element={<RequireAuth><TeamInvitationPage /></RequireAuth>} />
        <Route path="/team-invitations" element={<RequireAuth><TeamInvitationPage /></RequireAuth>} />
        <Route path="/teams/:teamId" element={<RequireAuth><TeamPage /></RequireAuth>} />
        <Route path="/pricing" element={<RequireAuth><PricingPage /></RequireAuth>} />
        <Route path="/math-showcase" element={<RequireAuth><MathShowcasePage /></RequireAuth>} />
        <Route path="/showcase" element={<RequireAuth><MathShowcasePage /></RequireAuth>} />
        <Route path="/history" element={<RequireAuth><HistoryPage /></RequireAuth>} />
        <Route path="/studio/new" element={<RequireAuth><CreateProjectPage /></RequireAuth>} />
        <Route path="/studio/threejs" element={<RequireAuth><ThreejsStudioPage /></RequireAuth>} />
        <Route path="/studio/sessions/:sessionId" element={<RequireAuth><CreationSessionEditorBridge /></RequireAuth>} />
        <Route path="/studio/:id/style" element={<RequireAuth><StyleConfigPage /></RequireAuth>} />
        <Route path="/studio/:id/editor" element={<RequireAuth><EditorPage /></RequireAuth>} />
        <Route path="/studio/:id" element={<RequireAuth><StoryboardPage /></RequireAuth>} />
        <Route path="/studio" element={<RequireAuth><StudioPage /></RequireAuth>} />
        {/* Agent home (mirrors novel agent entry) */}
        <Route path="/drama" element={<RequireAuth><DramaListPage /></RequireAuth>} />
        <Route path="/canvas" element={<RequireAuth><CanvasListPage /></RequireAuth>} />
        <Route path="/drama/dramas" element={<RequireAuth><DramaListPage /></RequireAuth>} />
        <Route path="/drama/assets" element={<RequireAuth><AssetLibraryPage /></RequireAuth>} />
        <Route path="/drama/projects/:projectId" element={<RequireAuth><ProjectWorkspacePage /></RequireAuth>} />
        <Route path="/drama/projects/:projectId/episodes" element={<RequireAuth><EpisodesPage /></RequireAuth>} />
        <Route path="/drama/projects/:projectId/episodes/:episodeId" element={<RequireAuth><EpisodeEditPage /></RequireAuth>} />
        <Route
          path="/drama/projects/:projectId/episodes/:episodeId/canvas"
          element={<RequireAuth><EpisodeStoryboardPage /></RequireAuth>}
        />
        <Route path="/drama/projects/:projectId/canvas" element={<RequireAuth><CanvasPage /></RequireAuth>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
      <MyTasks />
      <PersonalBusinessOverlays />
      <DocumentTitle />
      <DialogHost />
    </>
  )
}

// 数据路由才能拦截站内跳转；实例放在模块级，避免重渲染时重建浏览器历史。
const router = createBrowserRouter([{ path: '*', element: <AppRoutes /> }])

export default function App() {
  return <TeamPreviewProvider><RouterProvider router={router} /></TeamPreviewProvider>
}
