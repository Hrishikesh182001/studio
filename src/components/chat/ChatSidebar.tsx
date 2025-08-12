import { LogOut, MessageSquarePlus, BotMessageSquare } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "../ui/button";
import type { Chat } from "@/lib/types";
import { Skeleton } from "../ui/skeleton";

interface ChatSidebarProps {
  chats: Chat[];
  activeChatId: string | null;
  onNewChat: () => void;
}

export default function ChatSidebar({ chats, activeChatId, onNewChat }: ChatSidebarProps) {
  const { user, logout } = useAuth();

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-md bg-primary text-primary-foreground">
                <BotMessageSquare size={24} />
            </div>
          <h1 className="text-xl font-semibold group-data-[collapsible=icon]:hidden">ChatFlow</h1>
          <div className="ml-auto">
            <SidebarTrigger />
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="p-0">
        <div className="p-2">
          <Button variant="outline" className="w-full justify-center" onClick={onNewChat}>
            <MessageSquarePlus className="mr-2 h-4 w-4" />
            <span className="group-data-[collapsible=icon]:hidden">New Chat</span>
          </Button>
        </div>
        <ScrollArea className="h-[calc(100%-150px)]">
          <SidebarMenu>
            {!user ? (
                Array.from({length: 3}).map((_, i) => <SidebarMenuSkeleton key={i} showIcon={false}/>)
            ) : (
                chats.map((chat) => (
                <SidebarMenuItem key={chat.id}>
                    <SidebarMenuButton
                    asChild
                    isActive={chat.id === activeChatId}
                    tooltip={{
                        children: chat.title,
                        side: 'right',
                        align: 'center'
                    }}
                    >
                    <a href={`/chat/${chat.id}`}>
                        <span>{chat.title}</span>
                    </a>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                ))
            )}
          </SidebarMenu>
        </ScrollArea>
      </SidebarContent>

      <SidebarFooter>
        <div className="flex items-center gap-2">
          <Avatar className="h-8 w-8">
            <AvatarImage data-ai-hint="person avatar" src={`https://placehold.co/40x40.png?u=${user?.email}`} alt={user?.name} />
            <AvatarFallback>{user?.name?.[0].toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col text-sm group-data-[collapsible=icon]:hidden">
            <span className="font-semibold">{user?.name}</span>
            <span className="text-muted-foreground">{user?.email}</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="ml-auto group-data-[collapsible=icon]:mx-auto"
            onClick={logout}
          >
            <LogOut size={16} />
          </Button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
