import React from "react";
import { Route, Routes } from "react-router-dom";
import LoginSystem from "../pages/auth/LoginSystem";

/* Admin Imports */
import DashBoard from "../pages/admin/DashBoard";
import SideBar from "../components/SideBar";
import ChatsPage from "../pages/admin/ChatsPage";
import Archives from "../pages/admin/Archives";
import Users from "../pages/admin/Users";
import AssignCustomers from "../pages/admin/AssignCustomers";
import SettingsLayout from "../layout/SettingsLayout";
import EmailByHelpDesk from "../pages/admin/settingstabs/EmailByHelpDesk";
import FacebookMessenger from "../pages/admin/settingstabs/FacebookMessenger";
import AppleMessages from "../pages/admin/settingstabs/AppleMessages";
import ChatPage from "../pages/admin/settingstabs/Chats/ChatPage";
import Customization from "../pages/admin/settingstabs/websitewidget/Customization";
import Language from "../pages/admin/settingstabs/websitewidget/Language";
import Availability from "../pages/admin/settingstabs/websitewidget/Availability";
import WelcomeScreen from "../pages/admin/settingstabs/websitewidget/WelcomeScreen";
import PreChatForm from "../pages/admin/settingstabs/forms/PreChatForm";
import AskForEmail from "../pages/admin/settingstabs/forms/AskForEmail";
import PostChat from "../pages/admin/settingstabs/forms/PostChat";
import TicketForm from "../pages/admin/settingstabs/forms/TicketForm";
import EyeCatcher from "../pages/admin/settingstabs/engagement/EyeCatcher";
import ChatButton from "../pages/admin/settingstabs/engagement/ChatButton";
import QualityShowcase from "../pages/admin/settingstabs/engagement/QualityShowcase";
import Tags from "../pages/admin/settingstabs/Tags/Tags";
import SalesTracker from "../pages/admin/settingstabs/salestracker/SalesTracker";
import ChatAssignment from "../pages/admin/settingstabs/chatsettings/ChatAssignment";
import TranscriptForwarding from "../pages/admin/settingstabs/chatsettings/TranscriptForwarding";
import FileSharing from "../pages/admin/settingstabs/chatsettings/FileSharing";
import InactivityTimeouts from "../pages/admin/settingstabs/chatsettings/InactivityTimeouts";
import TrustedDomains from "../pages/admin/settingstabs/security/TrustedDomains";
import BannedCustomer from "../pages/admin/settingstabs/security/BannedCustomer";
import CreditCardMasking from "../pages/admin/settingstabs/security/CreditCardMasking";
import LoginSettings from "../pages/admin/settingstabs/security/LoginSettings";
import InstallLiveChat from "../pages/admin/settingstabs/InstallLiveChat";
import AgentNotification from "../pages/agent/pages/AgentNotification";

/* Agent Imports */
import AgentSideBar from "../components/AgentSideBar";
import AgentDashboard from "../pages/agent/AgentDashboard";
import AgentChats from "../pages/agent/AgentChats";

/* New ProtectedRoute */
import ProtectedRoute from "./ProtectedRoute";
import ResetPassword from "../pages/auth/reset-password";

const AppRoutes = () => {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LoginSystem />} />
      <Route path="/:cj/reset-password" element={<ResetPassword />} />

      {/* Admin routes */}
      <Route
<<<<<<< HEAD
        path="/admin-dashboard"
=======
        path="/admin-Dashboard"
>>>>>>> 329ce0e6b3e75704cf34199b59365749b974fc93
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <SideBar>
              <DashBoard />
            </SideBar>
          </ProtectedRoute>
        }
      />
      <Route
        path="/messages"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <SideBar>
              <ChatsPage />
            </SideBar>
          </ProtectedRoute>
        }
      />

      <Route
        path="/assigncustomer"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <SideBar>
              <AssignCustomers />
            </SideBar>
          </ProtectedRoute>
        }
      />

      <Route
        path="/trash"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <SideBar>
              <Archives />
            </SideBar>
          </ProtectedRoute>
        }
      />
      <Route
        path="/users"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <SideBar>
              <Users />
            </SideBar>
          </ProtectedRoute>
        }
      />

      <Route
        path="/settings"
        element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <SideBar>
              <SettingsLayout />
            </SideBar>
          </ProtectedRoute>
        }
      >
        <Route path="install-livechat" element={<InstallLiveChat />} />
        <Route path="email-by-livechat" element={<EmailByHelpDesk />} />
        <Route path="facebook-messenger" element={<FacebookMessenger />} />
        <Route path="apple-messages" element={<AppleMessages />} />
        <Route path="chat-page" element={<ChatPage />} />
        <Route path="websitewidget/customization" element={<Customization />} />
        <Route path="websitewidget/language" element={<Language />} />
        <Route path="websitewidget/availability" element={<Availability />} />
        <Route
          path="websitewidget/welcome-screen"
          element={<WelcomeScreen />}
        />
        <Route path="forms/pre-chat" element={<PreChatForm />} />
        <Route path="forms/ask-email" element={<AskForEmail />} />
        <Route path="forms/post-chat" element={<PostChat />} />
        <Route path="forms/ticket" element={<TicketForm />} />
        <Route path="engagement/eye-catcher" element={<EyeCatcher />} />
        <Route path="engagement/chat-button" element={<ChatButton />} />
        <Route
          path="engagement/quality-showcase"
          element={<QualityShowcase />}
        />
        <Route path="tags" element={<Tags />} />
        <Route path="sales-tracker" element={<SalesTracker />} />
        <Route
          path="chatsettings/chat-assignment"
          element={<ChatAssignment />}
        />
        <Route
          path="chatsettings/transcript-forwarding"
          element={<TranscriptForwarding />}
        />
        <Route path="chatsettings/file-sharing" element={<FileSharing />} />
        <Route
          path="chatsettings/inactivity-timeouts"
          element={<InactivityTimeouts />}
        />
        <Route path="security/trusted-domains" element={<TrustedDomains />} />
        <Route path="security/banned-customers" element={<BannedCustomer />} />
        <Route
          path="security/credit-card-masking"
          element={<CreditCardMasking />}
        />
        <Route path="security/login-settings" element={<LoginSettings />} />
      </Route>

      {/* Agent routes */}
      <Route
        path="/agent-dashboard"
        element={
          <ProtectedRoute allowedRoles={["agent"]}>
            <AgentSideBar>
              <AgentDashboard />
            </AgentSideBar>
          </ProtectedRoute>
        }
      />
      <Route
        path="/agent-chats"
        element={
          <ProtectedRoute allowedRoles={["agent"]}>
            <AgentSideBar>
              <AgentChats />
            </AgentSideBar>
          </ProtectedRoute>
        }
      />
      <Route
        path="/agent-notifications"
        element={
          <ProtectedRoute allowedRoles={["agent"]}>
            <AgentSideBar>
              <AgentNotification />
            </AgentSideBar>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
};

export default AppRoutes;
