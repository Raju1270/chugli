import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
} from '@/components/ui/sidebar'
import { useAuthStore } from '@/store/AuthStore'
import { getInitials } from '@/utils/utils'
import { Home, Inbox, LogOut, Mail, Settings, User } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'

const items = [
  { title: 'Home', url: '/', icon: Home },
  { title: 'Inbox', url: '/dashboard', icon: Inbox },
]

export default function AppSidebar() {
  const { user } = useAuthStore()
  const navigate = useNavigate()

  const handleLogout = async () => {
    useAuthStore.getState().logout()
    navigate('/login', { replace: true })
  }

  return (
    <Sidebar collapsible='icon' className="hidden md:flex">
      {/* <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarTrigger />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader> */}

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <Link to={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size='lg'
                  className='data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground rounded-full '
                >
                  <Avatar className='h-8 w-8'>
                    <AvatarImage
                      src={user?.profilePhoto ? user.profilePhoto : 'https://github.com/shadcn.png'}
                      alt={user?.userName || 'User'}
                    />
                    <AvatarFallback>
                      {user?.userName ? getInitials(user.userName) : <User className='h-4 w-4' />}
                    </AvatarFallback>
                  </Avatar>
                  {/* <div className='grid flex-1 text-left text-sm leading-tight'>
                    <span className='truncate font-semibold'>{user?.userName || 'User'}</span>
                    <span className='truncate text-xs text-muted-foreground'>{user?.email || 'user@example.com'}</span>
                  </div> */}
                </SidebarMenuButton>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                className='w-56 rounded-lg'
                side='right'
                align='end'
                sideOffset={8}
              >
                <div className='flex items-center gap-2 px-1 py-1.5 text-left text-sm'>
                  <Avatar className='h-8 w-8'>
                    <AvatarImage
                      src={user?.profilePhoto ? user.profilePhoto : 'https://github.com/shadcn.png'}
                      alt={user?.userName || 'User'}
                    />
                    <AvatarFallback>
                      {user?.userName ? getInitials(user.userName) : <User className='h-4 w-4' />}
                    </AvatarFallback>
                  </Avatar>
                  <div className='grid flex-1 text-left text-sm leading-tight'>
                    <span className='truncate font-semibold'>{user?.userName || 'User'}</span>
                    <span className='truncate text-xs text-muted-foreground'>
                      {user?.email || 'user@example.com'}
                    </span>
                  </div>
                </div>

                <DropdownMenuSeparator />

                <DropdownMenuItem className='cursor-pointer' onClick={() => navigate('/profile')}>
                  <User className='mr-2 h-4 w-4' /> Profile
                </DropdownMenuItem>
                <DropdownMenuItem className='cursor-pointer' onClick={() => navigate('/settings')}>
                  <Settings className='mr-2 h-4 w-4' /> Settings
                </DropdownMenuItem>

                <DropdownMenuSeparator />

                <DropdownMenuItem
                  className='cursor-pointer text-red-600 focus:text-red-600'
                  onClick={handleLogout}
                >
                  <LogOut className='mr-2 h-4 w-4' /> Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
