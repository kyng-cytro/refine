import { useState } from "react"
import { clearToken } from "@/lib/storage"
import Logo from "@/components/Logo"
import DevicesTab from "@/pages/dashboard/DevicesTab"
import HistoryTab from "@/pages/dashboard/HistoryTab"
import ProvidersTab from "@/pages/dashboard/ProvidersTab"
import TonesTab from "@/pages/dashboard/TonesTab"
import UsageTab from "@/pages/dashboard/UsageTab"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  BarChart3,
  History,
  KeyRound,
  LogOut,
  Menu,
  MessageSquareQuote,
  Smartphone,
} from "lucide-react"

const PAGES = [
  {
    title: "Usage",
    description: "Refinement volume and token usage across all devices.",
    Icon: BarChart3,
    Content: UsageTab,
    width: "max-w-5xl",
  },
  {
    title: "Devices",
    description: "Manage connected devices and generate pairing tokens.",
    Icon: Smartphone,
    Content: DevicesTab,
    width: "max-w-3xl",
  },
  {
    title: "Tones",
    description: "Global tones available to all users.",
    Icon: MessageSquareQuote,
    Content: TonesTab,
    width: "max-w-3xl",
  },
  {
    title: "History",
    description: "Refinement history across all connected devices.",
    Icon: History,
    Content: HistoryTab,
    width: "max-w-3xl",
  },
  {
    title: "Providers",
    description: "Configure AI provider API keys and enable models.",
    Icon: KeyRound,
    Content: ProvidersTab,
    width: "max-w-3xl",
  },
]

interface Props {
  onSignOut: () => void
}

export default function Dashboard({ onSignOut }: Props) {
  const [page, setPage] = useState(PAGES[0])
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const signOut = () => {
    clearToken()
    onSignOut()
  }

  const navigate = (next: (typeof PAGES)[number]) => {
    setPage(next)
    setSidebarOpen(false)
  }

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-56 shrink-0 flex-col border-r bg-sidebar transition-transform duration-200 md:static md:z-auto md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="px-5 py-5">
          <div className="flex items-center gap-2">
            <Logo />
            <span className="text-sm font-semibold">Refine Admin</span>
          </div>
        </div>

        <Separator />

        <nav className="flex-1 px-3 py-4 space-y-0.5">
          {PAGES.map((p) => (
            <button
              key={p.title}
              onClick={() => navigate(p)}
              className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                page === p
                  ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              }`}
            >
              <p.Icon className="h-4 w-4" />
              {p.title}
            </button>
          ))}
        </nav>

        <Separator />

        <div className="px-3 py-4">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
            onClick={signOut}
          >
            <LogOut className="h-4 w-4 mr-3" />
            Sign out
          </Button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <header className="border-b px-6 py-5 shrink-0 flex items-center gap-4">
          <button
            className="md:hidden mt-0.5 text-muted-foreground hover:text-foreground"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-lg font-semibold">{page.title}</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {page.description}
            </p>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-6 py-6 md:px-8">
          <div className={page.width}>
            <page.Content />
          </div>
        </main>
      </div>
    </div>
  )
}
