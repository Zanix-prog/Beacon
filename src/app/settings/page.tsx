"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useTheme } from "next-themes"
import { toast } from "sonner"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  User,
  Bell,
  Shield,
  Moon,
  Sun,
  Palette,
  Mail,
  Lock,
  Trash2,
  Sparkles,
  Check,
  Loader2,
  AlertTriangle,
  Eye,
  EyeOff,
  Save,
  LogOut,
  ChevronRight,
} from "lucide-react"
import { useAuth, useProfile } from "@/hooks/useAuth"

const easeOut = [0.25, 0.1, 0.25, 1] as [number, number, number, number]

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06, delayChildren: 0.1 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: easeOut },
  },
}

const tabContentVariants = {
  enter: { opacity: 0, y: 12, scale: 0.98 },
  center: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease: easeOut } },
  exit: { opacity: 0, y: -12, scale: 0.98, transition: { duration: 0.25, ease: easeOut } },
}

export default function SettingsPage() {
  const { user, profile, loading: authLoading, signOut } = useAuth()
  const { createProfile, loading: saveLoading } = useProfile()
  const { theme, setTheme } = useTheme()

  const [activeTab, setActiveTab] = React.useState("profile")
  const [saved, setSaved] = React.useState(false)

  // Profile form state
  const [fullName, setFullName] = React.useState("")
  const [username, setUsername] = React.useState("")
  const [emailNotifs, setEmailNotifs] = React.useState(true)
  const [showPasswordField, setShowPasswordField] = React.useState(false)
  const [password, setPassword] = React.useState("")
  const [showPassword, setShowPassword] = React.useState(false)
  const [deleteConfirm, setDeleteConfirm] = React.useState(false)

  // Sync profile data when it loads
  React.useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || "")
      setUsername(profile.username || "")
    }
  }, [profile])

  const handleSaveProfile = async () => {
    const result = await createProfile({
      full_name: fullName,
      username,
    })
    if (result.error) {
      toast.error("Failed to save profile", { description: result.error })
    } else {
      setSaved(true)
      toast.success("Profile updated", { description: "Your changes have been saved." })
      setTimeout(() => setSaved(false), 2000)
    }
  }

  const handleDeleteAccount = () => {
    toast.error("Account deletion not yet available", {
      description: "Contact support to delete your account.",
    })
    setDeleteConfirm(false)
  }

  const initials = React.useMemo(() => {
    if (profile?.full_name) {
      return profile.full_name
        .split(" ")
        .map((s: string) => s[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    }
    return user?.email?.charAt(0).toUpperCase() || "?"
  }, [profile, user])

  if (authLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="flex flex-col items-center gap-3"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
          >
            <Loader2 className="h-8 w-8 text-[#333EA9]" />
          </motion.div>
          <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">Loading your settings...</p>
        </motion.div>
      </div>
    )
  }

  if (!user) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="space-y-6"
    >
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: easeOut }}
      >
        <h1 className="text-3xl font-bold tracking-tight text-[#0F172A] dark:text-[#F1F5F9]">
          Settings
        </h1>
        <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
          Manage your account, preferences, and notifications.
        </p>
      </motion.div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        {/* Tab bar */}
        <motion.div layout className="overflow-x-auto pb-1">
          <TabsList className="inline-flex bg-[#F1F5F9] dark:bg-[#1E2235] p-1 rounded-xl gap-1">
            {[
              { value: "profile", icon: User, label: "Profile" },
              { value: "preferences", icon: Palette, label: "Preferences" },
              { value: "notifications", icon: Bell, label: "Notifications" },
              { value: "account", icon: Shield, label: "Account" },
            ].map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className="relative gap-2 rounded-lg data-[state=active]:bg-white dark:data-[state=active]:bg-[#12141E] data-[state=active]:shadow-sm text-sm whitespace-nowrap transition-all"
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
                {tab.value === activeTab && (
                  <motion.div
                    layoutId="active-tab-indicator"
                    className="absolute inset-0 rounded-lg bg-white dark:bg-[#12141E] shadow-sm -z-10"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </TabsTrigger>
            ))}
          </TabsList>
        </motion.div>

        {/* Tab content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            variants={tabContentVariants}
            initial="enter"
            animate="center"
            exit="exit"
          >
            {/* ───── PROFILE TAB ───── */}
            {activeTab === "profile" && (
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="space-y-6"
              >
                <motion.div variants={itemVariants}>
                  <Card className="overflow-hidden border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white dark:bg-[#12141E]">
                    {/* Gradient top bar */}
                    <div className="h-1 bg-gradient-to-r from-[#333EA9] to-[#00B4D8]" />

                    <div className="p-6 sm:p-8">
                      <h2 className="text-lg font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                        Personal Information
                      </h2>

                      <motion.div
                        variants={itemVariants}
                        className="mt-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6"
                      >
                        <motion.div
                          whileHover={{ scale: 1.05 }}
                          transition={{ type: "spring", stiffness: 300, damping: 15 }}
                        >
                          <Avatar className="h-20 w-20 ring-4 ring-[#333EA9]/10 ring-offset-2 ring-offset-white dark:ring-offset-[#12141E]">
                            <AvatarFallback className="text-xl font-bold bg-gradient-to-br from-[#333EA9] to-[#1A237E] text-white">
                              {initials}
                            </AvatarFallback>
                          </Avatar>
                        </motion.div>
                        <div>
                          <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                            {profile?.full_name || "User"}
                          </p>
                          <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">{user.email}</p>
                          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                            <Button
                              variant="outline"
                              size="sm"
                              className="mt-2 h-8 rounded-xl border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] text-xs text-[#64748B]"
                            >
                              Change Photo
                            </Button>
                          </motion.div>
                        </div>
                      </motion.div>

                      <motion.div variants={itemVariants} className="mt-8 grid gap-5 sm:grid-cols-2">
                        {[
                          {
                            label: "Full Name",
                            value: fullName,
                            setter: setFullName,
                            placeholder: "Your full name",
                          },
                          {
                            label: "Username",
                            value: username,
                            setter: setUsername,
                            placeholder: "your-username",
                          },
                          {
                            label: "Email",
                            value: user.email || "",
                            setter: undefined,
                            placeholder: "email@example.com",
                            disabled: true,
                          },
                          {
                            label: "Member Since",
                            value: user.created_at
                              ? new Date(user.created_at).toLocaleDateString("en-US", {
                                  year: "numeric",
                                  month: "long",
                                  day: "numeric",
                                })
                              : "Unknown",
                            setter: undefined,
                            disabled: true,
                          },
                        ].map((field) => (
                          <motion.div key={field.label} variants={itemVariants}>
                            <label className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                              {field.label}
                            </label>
                            <div className="relative mt-1.5">
                              <Input
                                value={field.value}
                                onChange={
                                  field.setter
                                    ? (e) => {
                                        field.setter(e.target.value)
                                        setSaved(false)
                                      }
                                    : undefined
                                }
                                placeholder={field.placeholder}
                                disabled={field.disabled}
                                className="rounded-xl border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.08)] text-sm transition-all focus:border-[#333EA9] focus:ring-2 focus:ring-[#333EA9]/10 h-10"
                              />
                              {field.disabled && (
                                <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                                  <Lock className="h-3.5 w-3.5 text-[#94A3B8]" />
                                </div>
                              )}
                            </div>
                          </motion.div>
                        ))}
                      </motion.div>

                      <motion.div variants={itemVariants} className="mt-8 flex items-center gap-3">
                        <motion.div
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.97 }}
                          className="inline-block"
                        >
                          <Button
                            variant="shader"
                            className="rounded-xl transition-all shadow-sm h-10"
                            onClick={handleSaveProfile}
                            disabled={saveLoading}
                          >
                            {saveLoading ? (
                              <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                              >
                                <Loader2 className="mr-2 h-4 w-4" />
                              </motion.div>
                            ) : saved ? (
                              <motion.span
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                className="flex items-center gap-2"
                              >
                                <Check className="h-4 w-4" /> Saved
                              </motion.span>
                            ) : (
                              <span className="flex items-center gap-2">
                                <Save className="h-4 w-4" /> Save Changes
                              </span>
                            )}
                          </Button>
                        </motion.div>

                        {saved && (
                          <motion.span
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0 }}
                            className="text-sm text-[#10B981]"
                          >
                            Changes saved successfully
                          </motion.span>
                        )}
                      </motion.div>
                    </div>
                  </Card>
                </motion.div>

                {/* Connected Accounts */}
                <motion.div variants={itemVariants}>
                  <Card className="p-6 sm:p-8 border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white dark:bg-[#12141E]">
                    <h2 className="text-lg font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                      Connected Accounts
                    </h2>
                    <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
                      Link your accounts for seamless sign-in.
                    </p>
                    <div className="mt-6 space-y-3">
                      {[
                        { name: "Google", connected: true, email: user.email },
                        { name: "GitHub", connected: false, email: null },
                      ].map((account) => (
                        <motion.div
                          key={account.name}
                          whileHover={{ x: 2 }}
                          className="flex items-center justify-between rounded-xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] p-4 transition-all"
                        >
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F1F5F9] dark:bg-[#1E2235]">
                              <span className="text-sm font-bold text-[#64748B]">
                                {account.name.charAt(0)}
                              </span>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                                {account.name}
                              </p>
                              <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                                {account.connected ? account.email : "Not connected"}
                              </p>
                            </div>
                          </div>
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={
                              account.connected
                                ? { scale: 1, backgroundColor: "#10B981" }
                                : { scale: 0 }
                            }
                            className="h-2.5 w-2.5 rounded-full bg-[#10B981]"
                          />
                        </motion.div>
                      ))}
                    </div>
                  </Card>
                </motion.div>
              </motion.div>
            )}

            {/* ───── PREFERENCES TAB ───── */}
            {activeTab === "preferences" && (
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="space-y-6"
              >
                <motion.div variants={itemVariants}>
                  <Card className="p-6 sm:p-8 border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white dark:bg-[#12141E]">
                    <h2 className="text-lg font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                      Appearance
                    </h2>
                    <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
                      Customize how Beacon looks for you.
                    </p>

                    <div className="mt-6 grid gap-3">
                      {[
                        {
                          icon: Sun,
                          label: "Light Mode",
                          desc: "Clean, bright interface",
                          value: "light",
                        },
                        {
                          icon: Moon,
                          label: "Dark Mode",
                          desc: "Easy on the eyes, low light",
                          value: "dark",
                        },
                      ].map((option) => (
                        <motion.div
                          key={option.value}
                          whileHover={{ x: 3 }}
                          onClick={() => setTheme(option.value)}
                          className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 transition-all ${
                            theme === option.value
                              ? "border-[#333EA9]/30 dark:border-[#22D3EE]/30 bg-[#333EA9]/5 dark:bg-[#22D3EE]/5"
                              : "border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] hover:bg-[#F1F5F9]/50 dark:hover:bg-[#1E2235]/50"
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`flex h-10 w-10 items-center justify-center rounded-lg transition-all ${
                                theme === option.value
                                  ? "bg-[#333EA9]/10 dark:bg-[#22D3EE]/10"
                                  : "bg-[#F1F5F9] dark:bg-[#1E2235]"
                              }`}
                            >
                              <option.icon
                                className={`h-5 w-5 transition-colors ${
                                  theme === option.value
                                    ? "text-[#333EA9] dark:text-[#22D3EE]"
                                    : "text-[#64748B]"
                                }`}
                              />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                                {option.label}
                              </p>
                              <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                                {option.desc}
                              </p>
                            </div>
                          </div>
                          <motion.div
                            animate={
                              theme === option.value
                                ? { scale: 1, opacity: 1 }
                                : { scale: 0.5, opacity: 0 }
                            }
                            transition={{ type: "spring", stiffness: 300, damping: 20 }}
                          >
                            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#333EA9] dark:bg-[#22D3EE]">
                              <Check className="h-3.5 w-3.5 text-white" />
                            </div>
                          </motion.div>
                        </motion.div>
                      ))}
                    </div>

                    <div className="mt-6 pt-6 border-t border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)]">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F1F5F9] dark:bg-[#1E2235]">
                            <Palette className="h-5 w-5 text-[#64748B]" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                              Reduced Motion
                            </p>
                            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                              Minimize animations across the app
                            </p>
                          </div>
                        </div>
                        <Switch className="data-[state=checked]:bg-[#333EA9]" />
                      </div>
                    </div>
                  </Card>
                </motion.div>
              </motion.div>
            )}

            {/* ───── NOTIFICATIONS TAB ───── */}
            {activeTab === "notifications" && (
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="space-y-6"
              >
                <motion.div variants={itemVariants}>
                  <Card className="p-6 sm:p-8 border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white dark:bg-[#12141E]">
                    <h2 className="text-lg font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                      Notification Preferences
                    </h2>
                    <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
                      Choose what updates you receive.
                    </p>

                    <div className="mt-6 space-y-2">
                      {/* Email toggle */}
                      <motion.div
                        variants={itemVariants}
                        className="flex items-center justify-between rounded-xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] p-4 transition-colors hover:bg-[#F1F5F9]/50 dark:hover:bg-[#1E2235]/50"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F1F5F9] dark:bg-[#1E2235]">
                            <Mail className="h-5 w-5 text-[#64748B]" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                              Email Notifications
                            </p>
                            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                              Receive updates and alerts via email
                            </p>
                          </div>
                        </div>
                        <motion.div whileTap={{ scale: 0.9 }}>
                          <Switch
                            checked={emailNotifs}
                            onCheckedChange={setEmailNotifs}
                            className="data-[state=checked]:bg-[#333EA9]"
                          />
                        </motion.div>
                      </motion.div>

                      {/* Sub-notifications */}
                      {[
                        { label: "Achievement Alerts", desc: "When you unlock a new achievement" },
                        { label: "Weekly Progress Report", desc: "Your career progress every Monday" },
                        { label: "Goal Reminders", desc: "Gentle nudges for upcoming goals" },
                        {
                          label: "New Opportunities",
                          desc: "Career matches and new paths available",
                        },
                        {
                          label: "Roadmap Updates",
                          desc: "When new roadmaps or steps are added",
                        },
                      ].map((n, i) => (
                        <motion.div
                          key={n.label}
                          variants={itemVariants}
                          className="flex items-center justify-between rounded-xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] p-4 pl-14 transition-colors hover:bg-[#F1F5F9]/50 dark:hover:bg-[#1E2235]/50"
                        >
                          <div>
                            <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                              {n.label}
                            </p>
                            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">{n.desc}</p>
                          </div>
                          <motion.div whileTap={{ scale: 0.9 }}>
                            <Switch
                              defaultChecked={i < 3}
                              className="data-[state=checked]:bg-[#333EA9]"
                            />
                          </motion.div>
                        </motion.div>
                      ))}
                    </div>
                  </Card>
                </motion.div>
              </motion.div>
            )}

            {/* ───── ACCOUNT TAB ───── */}
            {activeTab === "account" && (
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="space-y-6"
              >
                {/* Security */}
                <motion.div variants={itemVariants}>
                  <Card className="p-6 sm:p-8 border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] bg-white dark:bg-[#12141E]">
                    <div className="h-1 w-16 rounded-full bg-gradient-to-r from-[#333EA9] to-[#00B4D8] mb-6" />
                    <h2 className="text-lg font-semibold text-[#0F172A] dark:text-[#F1F5F9]">
                      Security
                    </h2>
                    <p className="mt-1 text-sm text-[#64748B] dark:text-[#94A3B8]">
                      Manage your password and account security.
                    </p>

                    <div className="mt-6 space-y-3">
                      {/* Password */}
                      <motion.div
                        variants={itemVariants}
                        className="rounded-xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] p-4 transition-colors hover:bg-[#F1F5F9]/30 dark:hover:bg-[#1E2235]/30"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F1F5F9] dark:bg-[#1E2235]">
                              <Lock className="h-5 w-5 text-[#64748B]" />
                            </div>
                            <div>
                              <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                                Password
                              </p>
                              <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                                {showPasswordField ? "Enter a new password" : "Last changed 30 days ago"}
                              </p>
                            </div>
                          </div>
                          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                            <Button
                              variant="outline"
                              size="sm"
                              className="rounded-xl border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] text-[#64748B]"
                              onClick={() => setShowPasswordField(!showPasswordField)}
                            >
                              {showPasswordField ? "Cancel" : "Change"}
                            </Button>
                          </motion.div>
                        </div>

                        <AnimatePresence>
                          {showPasswordField && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.3, ease: easeOut }}
                              className="overflow-hidden"
                            >
                              <div className="mt-4 pt-4 border-t border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)]">
                                <label className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                                  New Password
                                </label>
                                <div className="relative mt-1.5">
                                  <Input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Enter new password"
                                    className="rounded-xl border-[rgba(15,23,42,0.1)] dark:border-[rgba(255,255,255,0.08)] text-sm pr-10 h-10"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#64748B]"
                                  >
                                    {showPassword ? (
                                      <EyeOff className="h-4 w-4" />
                                    ) : (
                                      <Eye className="h-4 w-4" />
                                    )}
                                  </button>
                                </div>
                                <div className="mt-3 flex gap-2">
                                  {[
                                    { label: "8+ chars", met: password.length >= 8 },
                                    { label: "Uppercase", met: /[A-Z]/.test(password) },
                                    { label: "Number", met: /\d/.test(password) },
                                  ].map((req) => (
                                    <span
                                      key={req.label}
                                      className={`flex items-center gap-1 text-xs px-2 py-1 rounded-full transition-all ${
                                        req.met
                                          ? "bg-[#10B981]/10 text-[#10B981]"
                                          : "bg-[#F1F5F9] dark:bg-[#1E2235] text-[#94A3B8]"
                                      }`}
                                    >
                                      {req.met ? (
                                        <Check className="h-3 w-3" />
                                      ) : (
                                        <AlertTriangle className="h-3 w-3" />
                                      )}
                                      {req.label}
                                    </span>
                                  ))}
                                </div>
                                <motion.div
                                  whileHover={{ scale: 1.02 }}
                                  whileTap={{ scale: 0.97 }}
                                  className="mt-4"
                                >
                                  <Button
                                    size="sm"
                                    className="rounded-xl bg-[#333EA9] hover:bg-[#2A3498] text-white"
                                    disabled={password.length < 8}
                                  >
                                    Update Password
                                  </Button>
                                </motion.div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>

                      {/* Sessions */}
                      <motion.div
                        variants={itemVariants}
                        className="flex items-center justify-between rounded-xl border border-[rgba(15,23,42,0.06)] dark:border-[rgba(255,255,255,0.06)] p-4 transition-colors hover:bg-[#F1F5F9]/30 dark:hover:bg-[#1E2235]/30"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F1F5F9] dark:bg-[#1E2235]">
                            <LogOut className="h-5 w-5 text-[#64748B]" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-[#0F172A] dark:text-[#F1F5F9]">
                              Active Sessions
                            </p>
                            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                              1 active session
                            </p>
                          </div>
                        </div>
                        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                          <Button
                            variant="outline"
                            size="sm"
                            className="rounded-xl border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] text-[#64748B]"
                          >
                            View All
                          </Button>
                        </motion.div>
                      </motion.div>
                    </div>
                  </Card>
                </motion.div>

                {/* Danger Zone */}
                <motion.div variants={itemVariants}>
                  <Card className="p-6 sm:p-8 border border-red-200/50 dark:border-red-900/30 bg-red-50/50 dark:bg-red-950/20">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/30">
                        <AlertTriangle className="h-5 w-5 text-red-500" />
                      </div>
                      <div>
                        <h2 className="text-lg font-semibold text-red-600 dark:text-red-400">
                          Danger Zone
                        </h2>
                        <p className="text-sm text-[#64748B] dark:text-[#94A3B8]">
                          Irreversible actions for your account.
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 rounded-xl border border-red-200/60 dark:border-red-900/40 p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Trash2 className="h-5 w-5 text-red-500" />
                          <div>
                            <p className="text-sm font-medium text-red-600 dark:text-red-400">
                              Delete Account
                            </p>
                            <p className="text-xs text-[#64748B] dark:text-[#94A3B8]">
                              Permanently delete your account and all associated data
                            </p>
                          </div>
                        </div>
                        <motion.div
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="flex-shrink-0"
                        >
                          {deleteConfirm ? (
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                className="rounded-xl border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] text-xs"
                                onClick={() => setDeleteConfirm(false)}
                              >
                                Cancel
                              </Button>
                              <Button
                                size="sm"
                                className="rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs"
                                onClick={handleDeleteAccount}
                              >
                                Confirm Delete
                              </Button>
                            </div>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              className="rounded-xl border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30"
                              onClick={() => setDeleteConfirm(true)}
                            >
                              <Trash2 className="mr-1.5 h-3.5 w-3.5" /> Delete
                            </Button>
                          )}
                        </motion.div>
                      </div>

                      <AnimatePresence>
                        {deleteConfirm && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: easeOut }}
                            className="overflow-hidden"
                          >
                            <p className="mt-4 pt-4 border-t border-red-200/40 dark:border-red-900/30 text-sm text-red-600/80 dark:text-red-400/80">
                              This will permanently delete your profile, all career data, roadmaps,
                              goals, and progress. This action cannot be undone.
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </Card>
                </motion.div>

                {/* Sign Out */}
                <motion.div variants={itemVariants}>
                  <motion.div
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    className="inline-block"
                  >
                    <Button
                      variant="outline"
                      className="rounded-xl border-[rgba(15,23,42,0.08)] dark:border-[rgba(255,255,255,0.08)] text-[#64748B] gap-2"
                      onClick={signOut}
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                  </motion.div>
                </motion.div>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </Tabs>
    </motion.div>
  )
}
