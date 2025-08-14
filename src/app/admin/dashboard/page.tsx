import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BarChart, DollarSign, Users, Activity } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const mockStats = {
    totalUsers: 1345,
    totalEarnings: 75250,
    activeTasks: 12,
};

const mockUsers = [
    { id: '1', name: 'মোঃ আব্দুল্লাহ', email: 'abdullah@example.com', earnings: 5200, status: 'Active' },
    { id: '2', name: 'ফাতেমা আক্তার', email: 'fatema@example.com', earnings: 3150, status: 'Active' },
    { id: '3', name: 'সাইফুল ইসলাম', email: 'saiful@example.com', earnings: 8700, status: 'Banned' },
    { id: '4', name: 'আয়েশা সিদ্দিকা', email: 'ayesha@example.com', earnings: 1250, status: 'Active' },
    { id: '5', name: 'রাকিবুল হাসান', email: 'rakib@example.com', earnings: 6400, status: 'Active' },
];

export default function AdminDashboardPage() {
    return (
        <div>
            <h1 className="text-3xl font-bold font-headline">অ্যাডমিন ড্যাশবোর্ড</h1>
            <p className="text-muted-foreground">অ্যাপ্লিকেশন পরিচালনার জন্য আপনার কন্ট্রোল সেন্টার।</p>

            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">মোট ব্যবহারকারী</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{mockStats.totalUsers.toLocaleString('en-US')}</div>
                        <p className="text-xs text-muted-foreground">+50 from last week</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">মোট উপার্জন</CardTitle>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">৳{mockStats.totalEarnings.toLocaleString('bn-BD')}</div>
                        <p className="text-xs text-muted-foreground">+12% from last month</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">সক্রিয় কাজ</CardTitle>
                        <Activity className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-bold">{mockStats.activeTasks}</div>
                        <p className="text-xs text-muted-foreground">+2 since yesterday</p>
                    </CardContent>
                </Card>
            </div>

            <div className="mt-8">
                <Card>
                    <CardHeader>
                        <CardTitle>ব্যবহারকারী ব্যবস্থাপনা</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>নাম</TableHead>
                                    <TableHead>ইমেল</TableHead>
                                    <TableHead className="text-right">উপার্জন</TableHead>
                                    <TableHead>স্ট্যাটাস</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {mockUsers.map((user) => (
                                    <TableRow key={user.id}>
                                        <TableCell className="font-medium">{user.name}</TableCell>
                                        <TableCell>{user.email}</TableCell>
                                        <TableCell className="text-right">৳{user.earnings.toLocaleString('bn-BD')}</TableCell>
                                        <TableCell>
                                            <Badge variant={user.status === 'Active' ? 'default' : 'destructive'} className={`${user.status === 'Active' ? 'bg-green-500' : ''}`}>
                                                {user.status}
                                            </Badge>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
