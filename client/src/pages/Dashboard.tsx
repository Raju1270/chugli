/**
 * DASHBOARD ENTRY POINT.
 * DELEGATES TO CHAT DASHBOARD COMPONENT.
 */

import { type FC } from 'react'
import ChatDashboard from '@/features/chat/components/ChatDashboard'

const Dashboard: FC = () => {
  return <ChatDashboard />
}

export default Dashboard
