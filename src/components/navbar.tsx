import React from 'react';
import { View, Text, TouchableOpacity, SafeAreaView, StyleSheet, Dimensions } from 'react-native';

interface Tab {
  name: string;
  key: string;
}

interface NavBarProps {
  selectedTab: string;
  onSelectTab: (tabKey: string) => void;
}

const { width: screenWidth } = Dimensions.get('window');

const ICONS: { [key: string]: string } = {
  'Sincronia': '🔄',
  'Ocorrências': '🚨',
  'Solicitar': '➕',
  'Usuário': '👤',
};

const tabs: Tab[] = [
  { name: 'Sincronia', key: 'tab-sincronia' },
  { name: 'Ocorrências', key: 'tab-ocorrencias' },
  { name: 'Solicitar', key: 'tab-duas-vias' },
  { name: 'Usuário', key: 'tab-agente' },
];

const NavBar: React.FC<NavBarProps> = ({ selectedTab, onSelectTab }) => {
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.navBarContainer}>
        <View style={styles.navBar}>
          {tabs.map((tab) => (
            <TouchableOpacity
              key={tab.key}
              onPress={() => onSelectTab(tab.key)}
              style={[
                styles.tabButton,
                selectedTab === tab.key && styles.tabButtonSelected
              ]}
            >
              <View style={styles.tabContent}>
                <Text style={[
                  styles.iconText,
                  selectedTab === tab.key ? styles.iconSelected : styles.iconUnselected
                ]}>
                  {ICONS[tab.name]}
                </Text>
                <Text style={[
                  styles.tabText,
                  selectedTab === tab.key ? styles.tabTextSelected : styles.tabTextUnselected
                ]}>
                  {tab.name}
                </Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: '#fff',
  },
  navBarContainer: {
    width: '100%',
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.07)',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 8,
  },
  navBar: {
    flexDirection: 'row',
    justifyContent: 'space-between', 
    alignItems: 'center',
    height: 60,
    width: '100%',
    paddingHorizontal: 16, 
  },
  tabButton: {
    flex: 1, 
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    paddingVertical: 8,
  },
  tabButtonSelected: {
  },
  tabContent: {
    alignItems: 'center',
    padding: 9,
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 20,
    marginBottom: 2,
  },
  iconSelected: {
    color: '#3880ff',
  },
  iconUnselected: {
    color: '#92949c',
  },
  tabText: {
    fontSize: 12,
    fontWeight: '400',
    marginTop: 2,
  },
  tabTextSelected: {
    color: '#3880ff',
    fontWeight: '500',
  },
  tabTextUnselected: {
    color: '#92949c',
  },
});

export default NavBar;