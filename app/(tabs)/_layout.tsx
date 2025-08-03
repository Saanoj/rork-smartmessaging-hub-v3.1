import { Tabs } from "expo-router";
import { MessageSquare, Settings, TestTube, Bug } from "lucide-react-native";
import React from "react";
import { colors } from "@/constants/colors";


export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        headerShown: true,
        tabBarStyle: {
          borderTopColor: colors.border,
        },
        headerTitleStyle: {
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Inbox",
          tabBarIcon: ({ color }) => <MessageSquare size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Settings",
          tabBarIcon: ({ color }) => <Settings size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="hostaway-test"
        options={{
          title: "Test API",
          tabBarIcon: ({ color }) => <TestTube size={24} color={color} />,
        }}
      />
      <Tabs.Screen
        name="diagnostic"
        options={{
          title: "Debug",
          tabBarIcon: ({ color }) => <Bug size={24} color={color} />,
        }}
      />
    </Tabs>
  );
}