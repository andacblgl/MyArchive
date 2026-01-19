import { ModeToggle } from "@/components/mode-toggle"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function SettingsPage() {
    return (
        <div className="container max-w-2xl py-10 space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
                <p className="text-muted-foreground">Manage your preferences and app settings.</p>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Appearance</CardTitle>
                    <CardDescription>
                        Customize the look and feel of the application. Automatically switches between day and night themes.
                    </CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="font-medium">Theme</p>
                        <p className="text-sm text-muted-foreground">Select your preferred theme.</p>
                    </div>
                    <ModeToggle />
                </CardContent>
            </Card>

            <Card className="opacity-60">
                <CardHeader>
                    <CardTitle>Account</CardTitle>
                    <CardDescription>Mangage your account settings (Coming soon)</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">You are currently logged in.</p>
                </CardContent>
            </Card>
        </div>
    )
}
