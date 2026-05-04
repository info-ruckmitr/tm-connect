import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    StatusBar,
    Linking,
    Alert,
    ActivityIndicator,
    Image,
    Modal,
    ScrollView,
    Platform,
    TextInput,
    Clipboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import Ionicons from '@react-native-vector-icons/ionicons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Colors } from '../../theme/colors';
import { matchmakingTelecallingApi, api, commonApi, API_CONFIG, IVR_CONFIG } from '../../services/api';
import { savePendingFeedback } from '../../utils/feedbackHelper';
import { useAppSelector } from '../../store';

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 15,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    backBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    headerTitleContainer: {
        flex: 1,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0F172A',
    },
    headerSubtitle: {
        fontSize: 11,
        fontWeight: '700',
        color: '#3B82F6',
        letterSpacing: 0.5,
    },
    listContent: {
        paddingHorizontal: 15,
        paddingBottom: 20,
    },
    listHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 15,
    },
    listTitle: {
        fontSize: 13,
        fontWeight: '800',
        color: '#64748B',
        letterSpacing: 0.5,
    },
    searchContainer: {
        paddingHorizontal: 0,
        paddingVertical: 0,
        backgroundColor: '#FFFFFF',
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 2,
        paddingVertical: 2,
        backgroundColor: '#F8FAFC',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        gap: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        color: '#0F172A',
        fontWeight: '500',
    },
    leadCard: {
        backgroundColor: '#FFFFFF',
        marginBottom: 16,
        borderRadius: 24,
        padding: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 1,
        position: 'relative',
    },
    leadCardMatched: {
        backgroundColor: '#F0FDF4',
        borderColor: '#10B981',
        borderWidth: 2,
        shadowColor: '#10B981',
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 3,
    },
    leadCardRejected: {
        backgroundColor: '#FEE2E2',
        borderColor: '#EF4444',
        borderWidth: 2,
        shadowColor: '#EF4444',
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 3,
    },
    leadCardScreening: {
        backgroundColor: '#FEF3C7',
        borderColor: '#F59E0B',
        borderWidth: 2,
        shadowColor: '#F59E0B',
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 3,
    },
    leadCardConsentSent: {
        backgroundColor: '#E0F2FE',
        borderColor: '#0EA5E9',
        borderWidth: 2,
        shadowColor: '#0EA5E9',
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 3,
    },
    matchedBanner: {
        position: 'absolute',
        top: 0,
        right: 0,
        backgroundColor: '#10B981',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderTopRightRadius: 22,
        borderBottomLeftRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        zIndex: 10,
    },
    matchedBannerText: {
        fontSize: 10,
        fontWeight: '800',
        color: '#FFFFFF',
        letterSpacing: 0.5,
    },
    consentBadge: {
        position: 'absolute',
        top: 0,
        left: 0,
        backgroundColor: '#0EA5E9',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderTopLeftRadius: 22,
        borderBottomRightRadius: 16,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        zIndex: 10,
    },
    consentBadgeText: {
        fontSize: 10,
        fontWeight: '800',
        color: '#FFFFFF',
        letterSpacing: 0.5,
    },
    leadHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 16,
    },
    leadProfileRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        flex: 1,
    },
    avatarPlaceholder: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#F1F5F9',
        borderWidth: 2,
        borderColor: '#E2E8F0',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
        flexShrink: 0,
        overflow: 'hidden',
    },
    avatarMatched: {
        borderColor: '#10B981',
        backgroundColor: '#DCFCE7',
    },
    avatarImage: {
        width: '100%',
        height: '100%',
        borderRadius: 22,
    },
    leadInfo: {
        flex: 1,
        paddingTop: 2,
    },
    leadName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0F172A',
        marginBottom: 4,
    },
    leadIdRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    leadId: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
        marginRight: 6,
    },
    headerRightSection: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    statusUpdateButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#F59E0B',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#F59E0B',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 3,
    },
    statusBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        alignSelf: 'flex-start',
    },
    statusBadgeText: {
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 0.3,
    },
    leadStatsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10,
        marginBottom: 10,
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    statGridItem: {
        flex: 1,
    },
    gridLabel: {
        fontSize: 10,
        color: '#94A3B8',
        fontWeight: '600',
    },
    gridValue: {
        fontSize: 12,
        fontWeight: '600',
        color: '#0F172A',
        marginTop: 4,
    },
    leadMetaContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 16,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
        gap: 12,
    },
    metaLeft: {
        flex: 1,
    },
    metaRightSection: {
        flexDirection: 'column',
        gap: 8,
        alignItems: 'flex-end',
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 9,
    },
    dot: {
        width: 12,
        height: 12,
        borderRadius: 3.5,
        marginRight: 8,
    },
    metaText: {
        fontSize: 10,
        color: '#64748B',
        fontWeight: '500',
    },
    metaBold: {
        fontWeight: '700',
        color: '#0F172A',
    },
    metaButtons: {
        flexDirection: 'row',
        gap: 8,
    },
    metaBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        paddingHorizontal: 6,
        paddingVertical: 8,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    profileBtn: {
        backgroundColor: '#EFF6FF',
        borderColor: '#DBEAFE',
    },
    pipelineBtn: {
        backgroundColor: '#F0FDF4',
        borderColor: '#BBF7D0',
    },
    screeningBtn: {
        backgroundColor: '#F5F3FF',
        borderColor: '#DDD6FE',
    },
    metaBtnText: {
        fontSize: 11,
        fontWeight: '800',
        color: '#64748B',
    },
    pipelineStatusContainer: {
        backgroundColor: '#F0FDF4',
        borderRadius: 12,
        padding: 12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#BBF7D0',
    },
    pipelineStatusHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 8,
    },
    pipelineStatusLabel: {
        fontSize: 10,
        fontWeight: '800',
        color: '#10B981',
        letterSpacing: 0.5,
    },
    pipelineStatusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        marginBottom: 6,
    },
    pipelineStatusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 8,
    },
    pipelineStatusText: {
        fontSize: 13,
        fontWeight: '700',
        color: '#0F172A',
        flex: 1,
    },
    pipelineStatusDetail: {
        fontSize: 11,
        fontWeight: '600',
        color: '#64748B',
        marginLeft: 4,
    },
    pipelineSubBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        paddingHorizontal: 8,
        paddingVertical: 4,
        backgroundColor: '#FFFFFF',
        borderRadius: 6,
        marginTop: 4,
    },
    pipelineSubText: {
        fontSize: 11,
        fontWeight: '600',
        color: '#475569',
    },
    leadActions: {
        flexDirection: 'row',
        marginTop: 0,
        gap: 12,
    },
    ivrCallBtn: {
        flex: 1,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#F8FAFC',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
    },
    ivrCallBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0F172A',
        marginLeft: 6,
    },
    ivrConBtnText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#0F172A',
        marginLeft: 6,
    },
    checkConsentBtn: {
        flex: 1,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#10B981',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        shadowColor: '#10B981',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    checkConsentBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#FFFFFF',
        marginLeft: 6,
    },
    manualCallBtn: {
        flex: 1.2,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#3B82F6',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'row',
        shadowColor: '#3B82F6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    manualCallBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#FFFFFF',
        marginLeft: 6,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    loadingText: {
        marginTop: 16,
        fontSize: 14,
        color: '#64748B',
        fontWeight: '600',
    },
    errorText: {
        marginTop: 16,
        fontSize: 16,
        color: '#64748B',
        fontWeight: '600',
        textAlign: 'center',
    },
    retryBtn: {
        marginTop: 20,
        paddingHorizontal: 24,
        paddingVertical: 12,
        backgroundColor: Colors.primary,
        borderRadius: 12,
    },
    retryBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        marginTop: 16,
        fontSize: 18,
        fontWeight: '700',
        color: '#64748B',
    },
    emptySubtext: {
        marginTop: 8,
        fontSize: 14,
        color: '#94A3B8',
        textAlign: 'center',
    },
    // Pipeline Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'flex-end',
    },
    modalOverlayTouchable: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
    },
    pipelineModalContent: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        height: '85%',
        paddingBottom: 0,
        flexDirection: 'column',
    },
    pipelineModalHandle: {
        width: 40,
        height: 4,
        backgroundColor: '#E2E8F0',
        borderRadius: 2,
        alignSelf: 'center',
        marginTop: 12,
        marginBottom: 16,
    },
    pipelineModalHeader: {
        paddingHorizontal: 20,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    pipelineModalTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 4,
    },
    pipelineModalTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#0F172A',
    },
    pipelineModalSubtitle: {
        fontSize: 14,
        color: '#64748B',
        fontWeight: '600',
        marginLeft: 36,
    },
    pipelineModalScroll: {
        flex: 1,
    },
    pipelineModalScrollContent: {
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 20,
    },
    pipelineCurrentStatus: {
        backgroundColor: '#F0FDF4',
        borderRadius: 16,
        padding: 16,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#BBF7D0',
    },
    pipelineCurrentLabel: {
        fontSize: 11,
        fontWeight: '800',
        color: '#10B981',
        letterSpacing: 0.5,
        marginBottom: 8,
    },
    pipelineCurrentBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 4,
    },
    pipelineCurrentDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginRight: 10,
    },
    pipelineCurrentText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0F172A',
    },
    pipelineCurrentDetail: {
        fontSize: 13,
        color: '#64748B',
        fontWeight: '600',
        marginLeft: 20,
        marginTop: 4,
    },
    pipelineSteps: {
        paddingBottom: 20,
    },
    pipelineStep: {
        flexDirection: 'row',
        marginBottom: 0,
    },
    pipelineStepLeft: {
        alignItems: 'center',
        marginRight: 16,
    },
    pipelineStepIcon: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 2,
    },
    pipelineStepLine: {
        width: 2,
        flex: 1,
        backgroundColor: '#E2E8F0',
        marginTop: 4,
        marginBottom: 4,
    },
    pipelineStepRight: {
        flex: 1,
        paddingBottom: 24,
    },
    pipelineStepTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0F172A',
        marginBottom: 8,
    },
    pipelineStepTime: {
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '500',
        marginTop: 4,
    },
    pipelineStepPending: {
        fontSize: 13,
        color: '#94A3B8',
        fontStyle: 'italic',
    },
    pipelineStepDetails: {
        backgroundColor: '#F8FAFC',
        borderRadius: 12,
        padding: 12,
        gap: 8,
    },
    pipelineDetailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    pipelineDetailLabel: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '600',
    },
    pipelineDetailValue: {
        fontSize: 13,
        color: '#0F172A',
        fontWeight: '700',
        flex: 1,
        textAlign: 'right',
    },
    pipelineDetailBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
    },
    pipelineDetailBadgeText: {
        fontSize: 11,
        fontWeight: '700',
        textTransform: 'capitalize',
    },
    pipelineModalFooter: {
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 20,
        backgroundColor: '#FFFFFF',
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
    },
    pipelineModalCloseBtn: {
        backgroundColor: '#3B82F6',
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
    },
    pipelineModalCloseBtnText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    rescheduleButtonsRow: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 10,
    },
    rescheduleButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#EFF6FF',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        gap: 6,
        borderWidth: 1,
        borderColor: '#DBEAFE',
    },
    rescheduleButtonText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#3B82F6',
    },
    // Filter Modal Styles
    filterBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        gap: 6,
    },
    filterBtnActive: {
        backgroundColor: '#3B82F6',
        borderColor: '#3B82F6',
    },
    filterBtnText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    filterModalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(15, 23, 42, 0.4)',
        justifyContent: 'flex-end',
    },
    filterModalContent: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        paddingBottom: 40,
        paddingHorizontal: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -10 },
        shadowOpacity: 0.1,
        shadowRadius: 15,
        elevation: 20,
    },
    filterHandle: {
        width: 40,
        height: 5,
        backgroundColor: '#E2E8F0',
        borderRadius: 2.5,
        alignSelf: 'center',
        marginTop: 12,
        marginBottom: 24,
    },
    filterHeader: {
        marginBottom: 24,
    },
    filterTitle: {
        fontSize: 22,
        fontWeight: '800',
        color: '#0F172A',
        marginBottom: 4,
    },
    filterSubtitle: {
        fontSize: 14,
        color: '#94A3B8',
        fontWeight: '500',
    },
    filterOptionsGrid: {
        gap: 12,
    },
    filterOptionCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        padding: 16,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: 'transparent',
    },
    filterOptionSelected: {
        backgroundColor: '#EFF6FF',
        borderColor: '#3B82F6',
    },
    filterIconContainer: {
        width: 44,
        height: 44,
        borderRadius: 14,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    filterOptionLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: '#475569',
        flex: 1,
    },
    filterOptionLabelSelected: {
        color: '#1E40AF',
        fontWeight: '700',
    },
    filterCheckmark: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#3B82F6',
        justifyContent: 'center',
        alignItems: 'center',
    },
    clearFilterBtn: {
        marginTop: 20,
        paddingHorizontal: 20,
        paddingVertical: 10,
        backgroundColor: '#EFF6FF',
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#DBEAFE',
    },
    clearFilterBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#3B82F6',
    },

    // Custom Date Time Picker Styles
    customDatePickerModal: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    customDatePickerContainer: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 20,
        width: '100%',
        maxWidth: 400,
        maxHeight: '80%',
    },
    customDatePickerHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    customDatePickerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0F172A',
    },
    customDatePickerClose: {
        padding: 8,
    },
    dateInputContainer: {
        marginBottom: 20,
    },
    dateInputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748B',
        marginBottom: 8,
    },
    dateInput: {
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 8,
        padding: 12,
        backgroundColor: '#F8FAFC',
    },
    dateInputText: {
        fontSize: 16,
        color: '#0F172A',
        fontWeight: '500',
    },
    timeInputContainer: {
        marginBottom: 20,
    },
    timeInputLabel: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748B',
        marginBottom: 8,
    },
    timeInput: {
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 8,
        padding: 12,
        backgroundColor: '#F8FAFC',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    timeInputText: {
        fontSize: 16,
        color: '#0F172A',
        fontWeight: '500',
    },
    timePickerContainer: {
        maxHeight: 200,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        borderRadius: 8,
        backgroundColor: '#FFFFFF',
    },
    timeSlot: {
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    timeSlotSelected: {
        backgroundColor: '#EFF6FF',
    },
    timeSlotText: {
        fontSize: 14,
        color: '#64748B',
        textAlign: 'center',
    },
    timeSlotTextSelected: {
        color: '#3B82F6',
        fontWeight: '600',
    },
    customDatePickerButtons: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 20,
    },
    customDatePickerButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    customDatePickerCancelButton: {
        backgroundColor: '#F1F5F9',
    },
    customDatePickerConfirmButton: {
        backgroundColor: '#3B82F6',
    },
    customDatePickerButtonText: {
        fontSize: 16,
        fontWeight: '600',
    },
    customDatePickerCancelText: {
        color: '#64748B',
    },
    customDatePickerConfirmText: {
        color: '#FFFFFF',
    },
    pendingSheetOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.6)',
        justifyContent: 'flex-end',
    },
    pendingSheetContent: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        paddingHorizontal: 24,
        paddingTop: 12,
        paddingBottom: 40,
        minHeight: 400,
    },
    handleBar: {
        width: 40,
        height: 5,
        backgroundColor: '#E2E8F0',
        borderRadius: 10,
        alignSelf: 'center',
        marginBottom: 24,
    },
    pendingSheetHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 16,
    },
    pendingSheetTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: '#0F172A',
    },
    pendingMessage: {
        fontSize: 15,
        color: '#64748B',
        lineHeight: 22,
        marginBottom: 24,
    },
    userInfoCard: {
        backgroundColor: '#F8FAFC',
        borderRadius: 20,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    userInfoLabel: {
        fontSize: 12,
        fontWeight: '800',
        color: '#94A3B8',
        letterSpacing: 1,
        marginBottom: 12,
        textTransform: 'uppercase',
    },
    userInfoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    userInfoKey: {
        fontSize: 14,
        color: '#64748B',
        fontWeight: '600',
    },
    userInfoValue: {
        fontSize: 14,
        color: '#0F172A',
        fontWeight: '700',
    },
    roleText: {
        color: '#3B82F6',
    },
    callInfoCard: {
        backgroundColor: '#FFF7ED',
        borderRadius: 20,
        padding: 16,
        marginBottom: 24,
        borderWidth: 1,
        borderColor: '#FED7AA',
    },
    callInfoLabel: {
        fontSize: 12,
        fontWeight: '800',
        color: '#F97316',
        letterSpacing: 1,
        marginBottom: 12,
        textTransform: 'uppercase',
    },
    callInfoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    callInfoKey: {
        fontSize: 14,
        color: '#64748B',
        fontWeight: '600',
    },
    callInfoValue: {
        fontSize: 14,
        color: '#0F172A',
        fontWeight: '700',
    },
    submitNowBtn: {
        backgroundColor: Colors.primary,
        borderRadius: 18,
        height: 56,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 10,
        marginBottom: 12,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    submitNowText: {
        color: '#FFFFFF',
        fontWeight: '800',
        fontSize: 16,
    },
    cancelPendingBtn: {
        height: 56,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F1F5F9',
    },
    cancelPendingText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#475569',
    },

    // Transporter Card
    transporterCard: {
        marginHorizontal: 0,
        marginTop: 12,
        marginBottom: 4,
        backgroundColor: '#FFFFFF',
        borderRadius: 18,
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        shadowColor: '#3B82F6',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 6,
        elevation: 2,
    },
    transporterCardLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    transporterAvatarCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#EFF6FF',
        borderWidth: 1.5,
        borderColor: '#BFDBFE',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    transporterCardInfo: {
        flex: 1,
    },
    transporterCardName: {
        fontSize: 15,
        fontWeight: '700',
        color: '#0F172A',
        marginBottom: 3,
    },
    transporterCardId: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
    },
    transporterCardActions: {
        flexDirection: 'row',
        gap: 10,
        marginLeft: 12,
    },
    transporterCallBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#3B82F6',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#3B82F6',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 4,
    },
    transporterIvrBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#EFF6FF',
        borderWidth: 1.5,
        borderColor: '#BFDBFE',
        justifyContent: 'center',
        alignItems: 'center',
    },
    // Accordion Styles
    accordionToggle: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 10,
        paddingHorizontal: 12,
        backgroundColor: '#F0F9FF',
        borderRadius: 12,
        marginTop: 12,
        marginBottom: 8,
        gap: 8,
        borderWidth: 1,
        borderColor: '#BAE6FD',
    },
    accordionToggleText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#0369A1',
    },
    accordionContent: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        gap: 12,
    },
    accordionSection: {
        gap: 6,
    },
    accordionSectionTitle: {
        fontSize: 11,
        fontWeight: '800',
        color: '#94A3B8',
        letterSpacing: 0.5,
        textTransform: 'uppercase',
    },
    selectedJobCard: {
        backgroundColor: '#F8FAFC',
        padding: 10,
        borderRadius: 10,
        borderLeftWidth: 3,
        borderLeftColor: '#3B82F6',
        marginBottom: 6,
    },
    selectedJobTitle: {
        fontSize: 13,
        fontWeight: '700',
        color: '#0F172A',
        lineHeight: 18,
    },
    selectedJobInfo: {
        fontSize: 11,
        color: '#64748B',
        marginTop: 4,
    },
    matchStatusCard: {
        backgroundColor: '#FDF2F2',
        padding: 10,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#FEE2E2',
    },
    matchStatusHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        marginBottom: 4,
    },
    matchStatusText: {
        fontSize: 13,
        fontWeight: '700',
        color: '#991B1B',
        textTransform: 'capitalize',
    },
    matchFeedback: {
        fontSize: 12,
        color: '#B91C1C',
        lineHeight: 18,
    },
    matchTime: {
        fontSize: 10,
        color: '#94A3B8',
        marginTop: 4,
        textAlign: 'right',
    },
    statusModalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    statusModalContent: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        paddingHorizontal: 24,
        paddingVertical: 24,
        width: '85%',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 8,
    },
    statusModalTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0F172A',
        marginBottom: 4,
        textAlign: 'center',
    },
    statusModalSubtitle: {
        fontSize: 14,
        color: '#64748B',
        fontWeight: '500',
        textAlign: 'center',
        marginBottom: 20,
    },
    statusButtonsContainer: {
        marginBottom: 24,
        gap: 12,
    },
    statusButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#E2E8F0',
    },
    statusButtonSelected: {
        borderColor: '#3B82F6',
        backgroundColor: '#EFF6FF',
    },
    statusButtonRadio: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: '#CBD5E1',
        marginRight: 12,
        justifyContent: 'center',
        alignItems: 'center',
    },
    statusButtonRadioSelected: {
        borderColor: '#3B82F6',
    },
    statusButtonRadioDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#3B82F6',
    },
    statusButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748B',
    },
    statusButtonTextSelected: {
        color: '#3B82F6',
        fontWeight: '700',
    },
    statusModalButtons: {
        flexDirection: 'row',
        gap: 12,
    },
    statusModalCancelBtn: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    statusModalCancelBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#64748B',
    },
    statusModalConfirmBtn: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 12,
        backgroundColor: '#3B82F6',
        justifyContent: 'center',
        alignItems: 'center',
    },
    statusModalConfirmBtnDisabled: {
        opacity: 0.5,
    },
    statusModalConfirmBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    mapModalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    mapModalContent: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        width: '100%',
        height: '75%',
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
        elevation: 8,
    },
    mapModalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: '#E2E8F0',
        backgroundColor: '#F8FAFC',
    },
    mapModalTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0F172A',
    },
    mapContainer: {
        flex: 1,
        width: '100%',
    },
    map: {
        ...StyleSheet.absoluteFillObject,
    },
});

const LeadCard = React.memo(({ item, navigation, user, jobInfo, matchRecord, onRefresh, onShowPendingFeedback, onOpenMap }: { item: any, navigation: any, user: any, jobInfo: any, matchRecord?: any, onRefresh?: () => void, onShowPendingFeedback?: (data: any) => void, onOpenMap?: (item: any) => void }) => {
    const [showPipelineModal, setShowPipelineModal] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const [modalKey, setModalKey] = useState(0);
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
    const [statusLoading, setStatusLoading] = useState(false);
    const [showScreeningModal, setShowScreeningModal] = useState(false);

    // Date/Time picker states
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [showCustomDatePicker, setShowCustomDatePicker] = useState(false);
    const [datePickerMode, setDatePickerMode] = useState<'date' | 'time'>('date');
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [selectedDateForCustom, setSelectedDateForCustom] = useState(new Date());
    const [selectedTimeForCustom, setSelectedTimeForCustom] = useState('12:30 PM');
    const [interviewType, setInterviewType] = useState<'online' | 'physical'>('online');
    const [datePickerFor, setDatePickerFor] = useState<'start' | 'end'>('start');

    // Date picker handlers
    const openDatePicker = (type: 'online' | 'physical', dateFor: 'start' | 'end' = 'start') => {
        setInterviewType(type);
        setDatePickerFor(dateFor);
        setSelectedDateForCustom(new Date());
        setSelectedTimeForCustom('12:30 PM');
        setShowCustomDatePicker(true);
    };

    const generateTimeSlots = () => {
        const times = [];
        for (let hour = 0; hour < 24; hour++) {
            for (let minute = 0; minute < 60; minute += 30) {
                const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
                const ampm = hour < 12 ? 'AM' : 'PM';
                const time12 = `${hour12.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')} ${ampm}`;
                times.push({ time12, hour24: hour, minute24: minute });
            }
        }
        return times;
    };

    const formatDateForDisplay = (date: Date) => {
        const months = ['January', 'February', 'March', 'April', 'May', 'June',
            'July', 'August', 'September', 'October', 'November', 'December'];
        return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`;
    };

    const handleCustomDateTimeConfirm = () => {
        // Combine selected date and time
        const [time, ampm] = selectedTimeForCustom.split(' ');
        const [hours, minutes] = time.split(':');
        let hour24 = parseInt(hours);

        // Convert 12-hour to 24-hour format
        if (ampm === 'PM' && hour24 !== 12) {
            hour24 += 12;
        } else if (ampm === 'AM' && hour24 === 12) {
            hour24 = 0;
        }

        console.log('Selected Time:', selectedTimeForCustom, 'Converted to 24h:', hour24, ':', minutes);

        const combinedDateTime = new Date(selectedDateForCustom);
        combinedDateTime.setHours(hour24, parseInt(minutes), 0, 0);

        console.log('Final DateTime:', combinedDateTime.toISOString());

        setShowCustomDatePicker(false);

        if (interviewType === 'physical') {
            showPhysicalInterviewOptions(combinedDateTime);
        } else {
            updateInterviewTiming(combinedDateTime);
        }
    };

    const handleDateChange = (event: any, date?: Date) => {
        if (Platform.OS === 'android') {
            setShowDatePicker(false);
        }

        if (date) {
            setSelectedDate(date);
            if (datePickerMode === 'date') {
                // After selecting date, show time picker
                setDatePickerMode('time');
                if (Platform.OS === 'ios') {
                    // On iOS, we can show time picker immediately
                    setTimeout(() => setShowDatePicker(true), 100);
                } else {
                    // On Android, show time picker
                    setShowDatePicker(true);
                }
            } else {
                // Time selected, now update the interview
                if (interviewType === 'physical') {
                    // For physical interviews, show options to set start, end, or both
                    showPhysicalInterviewOptions(date);
                } else {
                    updateInterviewTiming(date);
                }
            }
        }
    };

    const showPhysicalInterviewOptions = (selectedDateTime: Date) => {
        Alert.alert(
            'Physical Interview Timing',
            'What would you like to update?',
            [
                {
                    text: 'Start Date Only',
                    onPress: () => updateInterviewTiming(selectedDateTime, 'start')
                },
                {
                    text: 'End Date Only',
                    onPress: () => updateInterviewTiming(selectedDateTime, 'end')
                },
                {
                    text: 'Both Start & End',
                    onPress: () => updateInterviewTiming(selectedDateTime, 'both')
                },
                {
                    text: 'Cancel',
                    style: 'cancel'
                }
            ]
        );
    };

    const updateInterviewTiming = async (dateTime: Date, physicalDateType?: 'start' | 'end' | 'both') => {
        try {
            // Format datetime in local timezone (not UTC)
            const year = dateTime.getFullYear();
            const month = String(dateTime.getMonth() + 1).padStart(2, '0');
            const day = String(dateTime.getDate()).padStart(2, '0');
            const hours = String(dateTime.getHours()).padStart(2, '0');
            const minutes = String(dateTime.getMinutes()).padStart(2, '0');
            const seconds = String(dateTime.getSeconds()).padStart(2, '0');
            const formattedDateTime = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

            console.log('Formatted DateTime (Local):', formattedDateTime);
            const updateParams: any = {
                user_id: parseInt(item.driver_id || item.user_id || 0), // Use driver ID
                transporter_id: parseInt(jobInfo?.user_id_transporter || jobInfo?.user_id || 0),
                job_id: parseInt(jobInfo?.id || 0), // Use the id field from job API response
            };

            if (interviewType === 'online') {
                updateParams.online_interview_timing = formattedDateTime;
            } else {
                // Handle physical interview dates
                if (physicalDateType === 'start' || physicalDateType === 'both') {
                    updateParams.physical_interview_start_date = formattedDateTime;
                }
                if (physicalDateType === 'end' || physicalDateType === 'both') {
                    updateParams.physical_interview_end_date = formattedDateTime;
                }

                // Fallback to original logic if no specific type provided
                if (!physicalDateType) {
                    if (datePickerFor === 'start') {
                        updateParams.physical_interview_start_date = formattedDateTime;
                    } else {
                        updateParams.physical_interview_end_date = formattedDateTime;
                    }
                }
            }

            console.log('Update Interview Request:', JSON.stringify(updateParams, null, 2));

            const response = await matchmakingTelecallingApi.interview.update(updateParams);

            if (response.data?.status || response.success) {
                const updateType = interviewType === 'online' ? 'Online interview' :
                    physicalDateType === 'both' ? 'Physical interview start & end dates' :
                        physicalDateType === 'start' ? 'Physical interview start date' :
                            physicalDateType === 'end' ? 'Physical interview end date' : 'Physical interview';

                Alert.alert('Success', `${updateType} updated successfully`);
                onRefresh?.();
            } else {
                Alert.alert('Error', response.data?.message || 'Failed to update interview timing');
            }
        } catch (error) {
            console.error('Error updating interview timing:', error);
            Alert.alert('Error', 'Failed to update interview timing');
        }
    };

    // Helper function to get status badge colors
    const getStatusBadgeColor = (status: string) => {
        const statusLower = status?.toLowerCase() || '';

        // Success states - Green
        if (statusLower === 'accepted' || statusLower === 'completed' || statusLower === 'hired' || statusLower === 'selected') {
            return { bg: '#DCFCE7', text: '#16A34A' };
        }
        // Warning/Pending states - Yellow/Orange
        if (statusLower === 'pending' || statusLower === 'shortlisted' || statusLower === 'scheduled') {
            return { bg: '#FEF3C7', text: '#D97706' };
        }
        // In Progress states - Blue
        if (statusLower === 'reached' || statusLower === 'in progress' || statusLower === 'ongoing') {
            return { bg: '#DBEAFE', text: '#3B82F6' };
        }
        // Rejected/Failed states - Red
        if (statusLower === 'rejected' || statusLower === 'failed' || statusLower === 'cancelled') {
            return { bg: '#FEE2E2', text: '#DC2626' };
        }
        // Default - Gray
        return { bg: '#F1F5F9', text: '#64748B' };
    };

    useEffect(() => {
        if (showPipelineModal) {
            console.log('=== Pipeline Modal Opened ===');
            console.log('Pipeline Status:', item.pipeline_status);
            console.log('Pipeline Detail:', item.pipeline_detail);
            console.log('Screening:', JSON.stringify(item.screening, null, 2));
            console.log('Interview:', JSON.stringify(item.interview, null, 2));
            // Force re-render by updating key
            setModalKey(prev => prev + 1);
        }
    }, [showPipelineModal]);

    // Map API response fields to display fields
    const statusColor =
        item.status === 'New' ? '#DCFCE7' :
            item.status === 'Pending' ? '#FEF3C7' :
                item.status === 'Connected' ? '#DBEAFE' :
                    '#FEE2E2';

    const statusTextColor =
        item.status === 'New' ? '#16A34A' :
            item.status === 'Pending' ? '#D97706' :
                item.status === 'Connected' ? '#3B82F6' :
                    '#DC2626';

    const imageUrl = item.images ? `${API_CONFIG.IMAGE_BASE_URL}${item.images}` : null;

    // Status Helper Functions
    const currentMatchStatus = item.match_making_status?.status || matchRecord?.match_status || (item.is_matched ? 'MATCHED' : null);

    const isPositiveStatus = (status: string | null | undefined) => {
        const s = status?.toLowerCase();
        return s === 'selected' || s === 'interview scheduled' || s === 'screening completed' || s === 'matched' || s === 'accepted';
    };

    const isNegativeStatus = (status: string | null | undefined) => {
        const s = status?.toLowerCase();
        return s === 'not_selected' || s === 'rejected' || s === 'cancelled' || s === 'failed';
    };

    const getMatchStatusInfo = (status: string | null | undefined) => {
        const s = status?.toLowerCase();
        if (!s) return null;

        if (isPositiveStatus(s)) {
            return { label: s.toUpperCase(), color: '#10B981', icon: 'checkmark-circle' };
        }
        if (isNegativeStatus(s)) {
            return { label: s.toUpperCase(), color: '#EF4444', icon: 'close-circle' };
        }
        if (s === 'pending') {
            return { label: 'PENDING', color: '#F59E0B', icon: 'time' };
        }
        return { label: s.toUpperCase(), color: '#3B82F6', icon: 'information-circle' };
    };

    const matchStatusInfo = getMatchStatusInfo(currentMatchStatus);
    const screeningStatus = item.screening?.status?.toLowerCase() || '';
    const isGreenline = jobInfo?.is_greenline;

    const useGreenTheme = isPositiveStatus(currentMatchStatus) || (isGreenline && (screeningStatus === 'accepted' || screeningStatus === 'shortlisted'));
    const useRedTheme = isNegativeStatus(currentMatchStatus) || (isGreenline && screeningStatus === 'rejected');
    const useYellowTheme = isGreenline && item.screening && !useGreenTheme && !useRedTheme;
    const consentSent = item.interview?.location_id !== null && item.interview?.location_id !== undefined;

    return (
        <View style={[
            styles.leadCard,
            useGreenTheme && styles.leadCardMatched,
            useRedTheme && styles.leadCardRejected,
            useYellowTheme && styles.leadCardScreening,
            consentSent && styles.leadCardConsentSent
        ]}>
            {consentSent && (
                <View style={styles.consentBadge}>
                    <FontAwesome6 name="crown" size={10} color="#FFFFFF" iconStyle="solid" />
                    <Text style={styles.consentBadgeText}>CONSENT SENT</Text>
                </View>
            )}
            {matchStatusInfo && (
                <View style={[styles.matchedBanner, { backgroundColor: matchStatusInfo.color }]}>
                    <Ionicons name={matchStatusInfo.icon as any} size={14} color="#FFFFFF" />
                    <Text style={styles.matchedBannerText}>
                        {matchStatusInfo.label}
                    </Text>
                </View>
            )}
            <View style={styles.leadHeader}>
                <View style={styles.leadProfileRow}>
                    <View style={[
                        styles.avatarPlaceholder,
                        useGreenTheme && styles.avatarMatched
                    ]}>
                        {imageUrl ? (
                            <Image
                                source={{ uri: imageUrl }}
                                style={styles.avatarImage}
                                resizeMode="cover"
                            />
                        ) : (
                            <FontAwesome6 name="user" size={20} color={useGreenTheme ? "#10B981" : "#94A3B8"} />
                        )}
                    </View>
                    <View style={styles.leadInfo}>
                        <Text style={styles.leadName}>{item.name}</Text>
                        <TouchableOpacity
                            style={styles.leadIdRow}
                            onPress={() => {
                                Clipboard.setString(item.unique_id);
                                Alert.alert('Copied', `TMID ${item.unique_id} copied to clipboard`);
                            }}
                        >
                            <Text style={styles.leadId}>{item.unique_id}</Text>
                            <FontAwesome6 name="copy" size={12} color={Colors.primary} />
                        </TouchableOpacity>
                    </View>
                </View>
                <View style={styles.headerRightSection}>
                    <TouchableOpacity
                        style={styles.statusUpdateButton}
                        onPress={() => setShowStatusModal(true)}
                    >
                        <FontAwesome6 name="flag" size={14} color="#FFFFFF" iconStyle="solid" />
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.leadStatsGrid}>
                <View style={styles.statGridItem}>
                    <Text style={styles.gridLabel}>STATE</Text>
                    <Text style={styles.gridValue}>{item.state || 'N/A'}</Text>
                </View>
                <View style={styles.statGridItem}>
                    <Text style={styles.gridLabel}>AGE</Text>
                    <Text style={styles.gridValue}>{item.age}</Text>
                </View>
                <View style={styles.statGridItem}>
                    <Text style={styles.gridLabel}>EXP</Text>
                    <Text style={styles.gridValue}>{item.experience}</Text>
                </View>
                <View style={styles.statGridItem}>
                    <Text style={styles.gridLabel}>INCOME</Text>
                    <Text style={styles.gridValue}>{item.income}</Text>
                </View>
            </View>

            <View style={styles.leadMetaContainer}>
                <View style={styles.metaLeft}>
                    <View style={styles.metaRow}>
                        <FontAwesome6 style={styles.dot} name="circle" size={12} color="#3B82F6" />
                        <Text style={styles.metaText}>Last Call: <Text style={styles.metaBold}>{item.last_call || 'Never'}</Text></Text>
                    </View>
                    <View style={styles.metaRow}>
                        <FontAwesome6 style={styles.dot} name="circle" size={12} color={item.feedback ? '#10B981' : '#F59E0B'} />
                        <Text style={styles.metaText}>Feedback: <Text style={styles.metaBold}>{item.feedback || 'No feedback'}</Text></Text>
                    </View>
                    <View style={styles.metaRow}>
                        <FontAwesome6 style={styles.dot} name="circle" size={12} color={Colors.secondary} />
                        <Text style={styles.metaText}>Applied: <Text style={styles.metaBold}>{item.applied_at}</Text></Text>
                    </View>
                    <View style={styles.metaRow}>
                        <FontAwesome6 style={styles.dot} name="circle" size={12} color="#10B981" />
                        <Text style={styles.metaText}>Subscription: <Text style={styles.metaBold}>{item.subscription || 'None'}</Text></Text>
                    </View>
                </View>
                <View style={styles.metaRightSection}>
                    <View style={styles.metaButtons}>
                        <TouchableOpacity
                            style={styles.metaBtn}
                            onPress={() => navigation.navigate('CallHistory', {
                                customer: {
                                    ...item,
                                    id: item.driver_id,
                                    tmid: item.unique_id,
                                    role: 'DRIVER'
                                },
                                module: 'matchmaking'
                            })}
                        >
                            <Ionicons name="time" size={14} color="#64748B" />
                            <Text style={[styles.metaBtnText, { color: '#64748B' }]}>History</Text>
                        </TouchableOpacity>
                        {jobInfo?.is_greenline && (
                            <TouchableOpacity
                                style={[styles.metaBtn, styles.pipelineBtn]}
                                onPress={() => setShowPipelineModal(true)}
                            >
                                <Ionicons name="git-network" size={14} color="#10B981" />
                                <Text style={[styles.metaBtnText, { color: '#10B981' }]}>Pipeline</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                    <View style={styles.metaButtons}>
                        <TouchableOpacity
                            style={[styles.metaBtn, styles.profileBtn]}
                            onPress={() => {
                                const mappedData = {
                                    ...item,
                                    tmId: item.unique_id,
                                    phone: item.mobile,
                                    drivingExperience: item.experience,
                                    currentIncome: item.income,
                                    id: item.driver_id,
                                };
                                navigation.navigate('DriverProfile', { driverData: mappedData });
                            }}
                        >
                            <Ionicons name="eye" size={14} color="#3B82F6" />
                            <Text style={[styles.metaBtnText, { color: '#3B82F6' }]}>Profile</Text>
                        </TouchableOpacity>
                        {jobInfo?.is_greenline && (
                            <TouchableOpacity
                                style={[styles.metaBtn, styles.screeningBtn]}
                                onPress={() => {
                                    navigation.navigate('ScreeningResults', {
                                        driverId: item.driver_id,
                                        driverName: item.name,
                                        driverTmId: item.unique_id,
                                    });
                                }}
                            >
                                <Ionicons name="clipboard" size={14} color="#8B5CF6" />
                                <Text style={[styles.metaBtnText, { color: '#8B5CF6' }]}>Screen</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                    {consentSent && (
                        <View style={[styles.metaButtons, { marginLeft: 10 }]}>
                            <TouchableOpacity
                                style={[styles.metaBtn, { backgroundColor: '#D1FAE5', borderColor: '#A7F3D0', flex: 1 }]}
                                onPress={async () => {
                                    try {
                                        const reqBody = {
                                            mobile_number: item.mobile,
                                        };

                                        console.log('[Check Consent] Payload:', JSON.stringify(reqBody, null, 2));
                                        const response = await matchmakingTelecallingApi.interview.checkConsent(reqBody);
                                        console.log('[Check Consent] Response:', JSON.stringify(response.data, null, 2));

                                        if (response.data?.success) {
                                            const consentData = response.data?.data;
                                            Alert.alert(
                                                'Consent Status',
                                                `Consent: ${consentData?.consent || 'N/A'}`,
                                                [{ text: 'OK', onPress: () => { } }]
                                            );
                                        } else {
                                            Alert.alert('Error', response.data?.message || 'Failed to check consent');
                                        }
                                    } catch (error) {
                                        console.error('Error checking consent:', error);
                                        Alert.alert('Error', 'Failed to check consent. Please try again.');
                                    }
                                }}
                            >
                                {/* <FontAwesome6 name="circle-check" size={14} color="#fff" /> */}
                                <Text style={[styles.metaBtnText, { color: '#000', fontSize: 9 }]}>Consent Check</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.metaBtn, styles.profileBtn]}
                                onPress={() => {
                                    if (onOpenMap) {
                                        onOpenMap(item);
                                    }
                                }}
                            >
                                <Ionicons name="location" size={14} color="#3B82F6" />
                                <Text style={[styles.metaBtnText, { color: '#3B82F6' }]}>Location</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </View>

            {/* Accordion Toggle Button */}
            {((item.selected_jobs && item.selected_jobs.length > 0) || item.match_making_status) && (
                <TouchableOpacity
                    style={styles.accordionToggle}
                    onPress={() => setIsExpanded(!isExpanded)}
                >
                    <Ionicons
                        name={isExpanded ? "chevron-up-circle" : "chevron-down-circle"}
                        size={20}
                        color="#3B82F6"
                    />
                    <Text style={styles.accordionToggleText}>
                        {isExpanded ? 'Hide Matching Details' : 'View Matching Details'}
                    </Text>
                    {item.selected_jobs && item.selected_jobs.length > 0 && (
                        <View style={{ backgroundColor: '#3B82F6', borderRadius: 10, paddingHorizontal: 6, paddingVertical: 1 }}>
                            <Text style={{ color: '#FFFFFF', fontSize: 10, fontWeight: '800' }}>{item.selected_jobs.length}</Text>
                        </View>
                    )}
                </TouchableOpacity>
            )}

            {/* Screening Modal - Greenline Only */}
            <Modal
                visible={showScreeningModal}
                transparent
                animationType="slide"
                onRequestClose={() => setShowScreeningModal(false)}
            >
                <TouchableOpacity
                    style={styles.pendingSheetOverlay}
                    activeOpacity={1}
                    onPress={() => setShowScreeningModal(false)}
                >
                    <View style={styles.pendingSheetContent} onStartShouldSetResponder={() => true}>
                        <View style={styles.handleBar} />

                        {/* Header */}
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 8 }}>
                            <View style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: '#EDE9FE', justifyContent: 'center', alignItems: 'center' }}>
                                <Ionicons name="clipboard" size={18} color="#8B5CF6" />
                            </View>
                            <View style={{ flex: 1 }}>
                                <Text style={{ fontSize: 15, fontWeight: '800', color: '#0F172A' }}>Driver Screening</Text>
                                <Text style={{ fontSize: 11, color: '#8B5CF6', fontWeight: '600' }}>{item.name} · {item.unique_id}</Text>
                            </View>
                            <TouchableOpacity onPress={() => setShowScreeningModal(false)}>
                                <Ionicons name="close-circle" size={24} color="#94A3B8" />
                            </TouchableOpacity>
                        </View>

                        {/* Screening Details */}
                        <View style={{ gap: 10 }}>
                            {([
                                { label: 'License Type', value: item.license_type || item.Type_of_License || 'N/A', icon: 'card-outline' },
                                { label: 'License No.', value: item.license_number || item.License_Number || 'N/A', icon: 'id-card-outline' },
                                { label: 'Experience', value: item.experience ? `${item.experience} yrs` : 'N/A', icon: 'time-outline' },
                                { label: 'Vehicle Types', value: Array.isArray(item.vehicle_type_names) ? item.vehicle_type_names.join(', ') : (item.vehicle_type_names || 'N/A'), icon: 'car-outline' },
                                { label: 'Current Income', value: item.income || item.Current_Monthly_Income || 'N/A', icon: 'wallet-outline' },
                                { label: 'Expected Income', value: item.Expected_Monthly_Income || 'N/A', icon: 'trending-up-outline' },
                                { label: 'State', value: item.state || item.state_name || 'N/A', icon: 'location-outline' },
                                { label: 'Job Placement', value: item.job_placement ? 'Open to placement' : 'N/A', icon: 'briefcase-outline' },
                                { label: 'Match Status', value: matchRecord?.status || 'Not Matched', icon: 'git-network-outline' },
                                { label: 'Applied At', value: item.applied_at || 'N/A', icon: 'calendar-outline' },
                            ] as { label: string; value: string; icon: string }[]).map((row, idx) => (
                                <View key={idx} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 6, borderBottomWidth: idx < 9 ? 1 : 0, borderBottomColor: '#F1F5F9' }}>
                                    <View style={{ width: 28, height: 28, borderRadius: 8, backgroundColor: '#EDE9FE', justifyContent: 'center', alignItems: 'center', flexShrink: 0 }}>
                                        <Ionicons name={row.icon as any} size={14} color="#8B5CF6" />
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <Text style={{ fontSize: 10, fontWeight: '700', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: 0.5 }}>{row.label}</Text>
                                        <Text style={{ fontSize: 13, fontWeight: '600', color: '#1E293B', marginTop: 1 }}>{row.value}</Text>
                                    </View>
                                </View>
                            ))}
                        </View>

                        {/* Close Button */}
                        <TouchableOpacity
                            style={[styles.submitNowBtn, { marginTop: 16, backgroundColor: '#8B5CF6' }]}
                            onPress={() => setShowScreeningModal(false)}
                        >
                            <Ionicons name="checkmark-circle" size={18} color="#FFFFFF" />
                            <Text style={styles.submitNowText}>Done</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>

            {/* Accordion Content */}
            {isExpanded && (
                <View style={styles.accordionContent}>
                    {/* Selected Jobs Section */}
                    {item.selected_jobs && item.selected_jobs.length > 0 && (
                        <View style={styles.accordionSection}>
                            <Text style={styles.accordionSectionTitle}>Selected Jobs</Text>
                            {item.selected_jobs.map((job: any, index: number) => (
                                <View key={index} style={styles.selectedJobCard}>
                                    <TouchableOpacity
                                        onPress={() => {
                                            Clipboard.setString(String(job.job_id));
                                            Alert.alert('Copied', `Job ID ${job.job_id} copied to clipboard`);
                                        }}
                                    >
                                        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                                            <Text style={styles.selectedJobTitle}>Job ID: {job.job_id}</Text>
                                            <Ionicons name="copy" size={16} color={Colors.primary} />
                                        </View>
                                    </TouchableOpacity>
                                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 4 }}>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                                            <Ionicons name="location" size={12} color="#64748B" />
                                            <Text style={styles.selectedJobInfo}>{job.job_location || 'N/A'}</Text>
                                        </View>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                                            <Ionicons name="calendar-outline" size={12} color="#64748B" />
                                            <Text style={styles.selectedJobInfo}>{job.selected_at}</Text>
                                        </View>
                                    </View>
                                </View>
                            ))}
                        </View>
                    )}

                    {/* Match Making Status Section */}
                    {currentMatchStatus && (
                        <View style={styles.accordionSection}>
                            <Text style={styles.accordionSectionTitle}>Final Match Status</Text>
                            <View style={[
                                styles.matchStatusCard,
                                useGreenTheme && { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' }
                            ]}>
                                <View style={styles.matchStatusHeader}>
                                    <Ionicons
                                        name={useGreenTheme ? "checkmark-circle" : (useRedTheme ? "close-circle" : "time")}
                                        size={18}
                                        color={useGreenTheme ? "#16A34A" : (useRedTheme ? "#B91C1C" : "#D97706")}
                                    />
                                    <Text style={[
                                        styles.matchStatusText,
                                        useGreenTheme && { color: '#166534' }
                                    ]}>
                                        {currentMatchStatus}
                                    </Text>
                                </View>
                                {(item.match_making_status?.feedback || matchRecord?.feedback) && (
                                    <Text style={[
                                        styles.matchFeedback,
                                        useGreenTheme && { color: '#15803D' }
                                    ]}>
                                        {item.match_making_status?.feedback || matchRecord?.feedback}
                                    </Text>
                                )}
                                {(item.match_making_status?.called_at || matchRecord?.called_at) && (
                                    <Text style={styles.matchTime}>Called on: {item.match_making_status?.called_at || matchRecord?.called_at}</Text>
                                )}
                            </View>
                        </View>
                    )}
                </View>
            )}

            {/* Pipeline Status Badge - Only for Greenline Jobs */}
            {jobInfo?.is_greenline && item.pipeline_status && (
                <View style={styles.pipelineStatusContainer}>
                    <View style={styles.pipelineStatusHeader}>
                        <Ionicons name="git-network" size={12} color="#10B981" />
                        <Text style={styles.pipelineStatusLabel}>GREENLINE PIPELINE</Text>
                    </View>
                    <View style={styles.pipelineStatusBadge}>
                        <View style={[
                            styles.pipelineStatusDot,
                            {
                                backgroundColor:
                                    item.pipeline_status === 'Applied' ? '#F59E0B' :
                                        item.pipeline_status === 'Screening Completed' ? '#3B82F6' :
                                            item.pipeline_status?.includes('Interview') ? '#8B5CF6' :
                                                item.pipeline_status === 'Hired' ? '#10B981' :
                                                    '#64748B'
                            }
                        ]} />
                        <Text style={styles.pipelineStatusText}>{item.pipeline_status}</Text>
                        {/* {item.pipeline_detail && (
                            <Text style={styles.pipelineStatusDetail}>• {item.pipeline_detail}</Text>
                        )} */}
                    </View>
                    {/* Screening Badge */}
                    {item.screening && (
                        <View style={styles.pipelineSubBadge}>
                            <FontAwesome6 name="clipboard-check" size={10} color="#3B82F6" iconStyle="solid" />
                            <Text style={styles.pipelineSubText}>
                                Screening: {item.screening.result}% - {item.screening.telecaller_status}
                            </Text>
                        </View>
                    )}
                    {/* Interview Badge */}
                    {item.interview && (
                        <View style={styles.pipelineSubBadge}>
                            <FontAwesome6 name="video" size={10} color="#8B5CF6" iconStyle="solid" />
                            <Text style={styles.pipelineSubText}>
                                Interview: {item.interview.online_interview_status || item.interview.physical_interview_status}
                            </Text>
                        </View>
                    )}
                </View>
            )}

            <View style={styles.leadActions}>

                <TouchableOpacity
                    style={styles.manualCallBtn}
                    onPress={async () => {
                        if (item?.mobile) {
                            try {
                                // Validate required transporter data
                                if (!jobInfo) {
                                    Alert.alert('Error', 'Job information not available. Please try again.');
                                    return;
                                }

                                const transporterTmId = jobInfo?.tm_user_id || jobInfo?.transporter_tm_id || jobInfo?.unique_id_transporter;
                                const transporterUserId = jobInfo?.user_id || jobInfo?.user_id_transporter || 0;
                                const transporterName = jobInfo?.transporter_name || 'Unknown Transporter';
                                const jobIdValue = jobInfo?.job_id || jobInfo?.id || '';

                                console.log('--- Preparing Job Matching Call ---');
                                console.log('Transporter TM ID:', transporterTmId);
                                console.log('Transporter User ID:', transporterUserId);
                                console.log('Transporter Name:', transporterName);
                                console.log('Job ID:', jobIdValue);

                                if (!transporterTmId || transporterTmId === 'NA') {
                                    Alert.alert('Error', 'Transporter details are incomplete. Cannot initiate call.');
                                    return;
                                }

                                // Prepare unified request body
                                const reqBody = {
                                    user_id: String(item.driver_id),
                                    user_name: item.name,
                                    user_mobile: item.mobile,
                                    user_tm_id: item.unique_id,
                                    assigned_to: String(user?.id || 0),
                                    assigned_name: user?.name || '',
                                    assigned_number: user?.mobile || '',
                                    did_number: IVR_CONFIG.getDidNumber(user?.emp_for),
                                    process: 'Job Matching - Driver Manual',
                                    call_type: 'manual',
                                    job_id: jobIdValue,
                                };

                                console.log('[Job Applicants Manual Call] Payload:', JSON.stringify(reqBody, null, 2));
                                const response = await matchmakingTelecallingApi.leads.initiateIvrCall(reqBody);
                                console.log('[Job Applicants Manual Call] Response:', JSON.stringify(response.data, null, 2));

                                if (response.data?.success === false || !response.data?.success) {
                                    if (response.data?.errors) {
                                        Alert.alert('Validation Error', response.data.message || 'Check console for details');
                                        return;
                                    }
                                    onShowPendingFeedback?.(response.data);
                                    return;
                                }

                                const callLogId = response.data?.call_log_id || response.data?.id || response.data?.data?.id || response.data?.data?.call_log_id;
                                const finalMatchId = matchRecord?.id || item.application_id || item.id || '';

                                await savePendingFeedback({
                                    leadData: {
                                        id: item.driver_id,
                                        name: item.name,
                                        mobile: item.mobile,
                                        role: 'driver',
                                        tmid: item.unique_id,
                                        job_id: jobIdValue,
                                        job_title: jobInfo?.job_title,
                                        transporter_name: transporterName,
                                        transporter_tm_id: transporterTmId,
                                        transporter_id: jobInfo?.user_id_transporter || jobInfo?.user_id,
                                        transporter_mobile: jobInfo?.transporter_mobile,
                                        match_status: matchRecord?.status || 'pending',
                                    },
                                    callType: 'manual',
                                    timestamp: Date.now(),
                                    callLogId: callLogId ? String(callLogId) : '',
                                });

                                Linking.openURL(`tel:${item.mobile}`);
                                navigation.navigate('ApplicantFeedback', {
                                    leadData: {
                                        id: item.driver_id,
                                        name: item.name,
                                        mobile: item.mobile,
                                        role: 'driver',
                                        tmid: item.unique_id,
                                        job_id: jobIdValue,
                                        job_title: jobInfo?.job_title,
                                        transporter_name: transporterName,
                                        transporter_tm_id: transporterTmId,
                                        transporter_id: jobInfo?.user_id_transporter || jobInfo?.user_id,
                                        transporter_mobile: jobInfo?.transporter_mobile,
                                        match_status: matchRecord?.status || 'pending',
                                    },
                                    callType: 'manual',
                                    callLogId: callLogId ? String(callLogId) : undefined,
                                    matchId: finalMatchId ? String(finalMatchId) : undefined,
                                    isJobMatching: true,
                                    job_info: jobInfo,
                                });
                            } catch (error) {
                                console.error('Error initiating manual call:', error);
                                Alert.alert('Error', 'Failed to initiate call. Please try again.');
                            }
                        } else {
                            Alert.alert('Error', 'Contact number not available');
                        }
                    }}
                >
                    <FontAwesome6 name="phone" size={16} color="#FFFFFF" iconStyle="solid" />
                    <Text style={styles.manualCallBtnText}>Manual</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.ivrCallBtn}
                    onPress={async () => {
                        try {
                            if (!jobInfo) {
                                Alert.alert('Error', 'Job information not available.');
                                return;
                            }

                            const transporterTmId = jobInfo?.tm_user_id || jobInfo?.transporter_tm_id || jobInfo?.unique_id_transporter;
                            const transporterName = jobInfo?.transporter_name || 'Unknown Transporter';
                            const jobIdValue = jobInfo?.job_id || jobInfo?.id || '';

                            if (!transporterTmId || transporterTmId === 'NA') {
                                Alert.alert('Error', 'Transporter details incomplete. Cannot initiate IVR call.');
                                return;
                            }

                            const reqBody = {
                                user_id: String(item.driver_id),
                                user_name: item.name,
                                user_mobile: item.mobile,
                                user_tm_id: item.unique_id,
                                assigned_to: String(user?.id || 0),
                                assigned_name: user?.name || '',
                                assigned_number: user?.mobile || '',
                                did_number: IVR_CONFIG.getDidNumber(user?.emp_for),
                                process: 'Job Matching - Driver IVR',
                                call_type: 'ivr',
                                job_id: jobIdValue,
                            };

                            console.log('[Job Applicants IVR Call] Payload:', JSON.stringify(reqBody, null, 2));
                            const response = await matchmakingTelecallingApi.leads.initiateIvrCall(reqBody);
                            console.log('[Job Applicants IVR Call] Response:', JSON.stringify(response.data, null, 2));

                            if (response.data?.success === false || !response.data?.success) {
                                if (response.data?.errors) {
                                    Alert.alert('Validation Error', response.data.message || 'Check console for details');
                                    return;
                                }
                                onShowPendingFeedback?.(response.data);
                                return;
                            }

                            if (response.success || response.data?.success) {
                                const callLogId = response.data?.call_log_id || response.data?.id || response.data?.data?.id || response.data?.data?.call_log_id;
                                const phoneToCall = response.data?.phone || response.data?.data?.phone;
                                const finalMatchId = matchRecord?.id || item.application_id || item.id || '';

                                await savePendingFeedback({
                                    leadData: {
                                        id: item.driver_id,
                                        name: item.name,
                                        mobile: item.mobile,
                                        role: 'driver',
                                        tmid: item.unique_id,
                                        job_id: jobIdValue,
                                        job_title: jobInfo?.job_title,
                                        transporter_name: transporterName,
                                        transporter_tm_id: transporterTmId,
                                        match_status: matchRecord?.status || 'pending',
                                    },
                                    callType: 'ivr',
                                    timestamp: Date.now(),
                                    callLogId: callLogId ? String(callLogId) : '',
                                });

                                if (phoneToCall) {
                                    Linking.openURL(`tel:${phoneToCall}`);
                                }

                                setTimeout(() => {
                                    navigation.navigate('ApplicantFeedback', {
                                        leadData: {
                                            id: item.driver_id,
                                            name: item.name,
                                            mobile: item.mobile,
                                            role: 'driver',
                                            tmid: item.unique_id,
                                            job_id: jobIdValue,
                                            job_title: jobInfo?.job_title,
                                            transporter_name: transporterName,
                                            transporter_tm_id: transporterTmId,
                                            transporter_id: jobInfo?.user_id_transporter || jobInfo?.user_id,
                                            transporter_mobile: jobInfo?.transporter_mobile,
                                            match_status: matchRecord?.status || 'pending',
                                        },
                                        callType: 'ivr',
                                        isIvrCall: true,
                                        callLogId: callLogId ? String(callLogId) : undefined,
                                        matchId: finalMatchId ? String(finalMatchId) : undefined,
                                        isJobMatching: true,
                                        job_info: jobInfo,
                                    });
                                }, 800);
                            } else {
                                Alert.alert('Error', response.data?.message || 'Failed to initiate IVR call');
                            }
                        } catch (error) {
                            console.error('Error initiating IVR call:', error);
                            Alert.alert('Error', 'Failed to initiate IVR call. Please try again.');
                        }
                    }}
                >
                    <FontAwesome6 name="headset" size={16} color="#3B82F6" iconStyle="solid" />
                    <Text style={styles.ivrCallBtnText}>IVR</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={styles.ivrCallBtn}
                    onPress={async () => {
                        try {
                            if (!jobInfo) {
                                Alert.alert('Error', 'Job information not available.');
                                return;
                            }

                            const transporterTmId = jobInfo?.tm_user_id || jobInfo?.transporter_tm_id || jobInfo?.unique_id_transporter;
                            const transporterName = jobInfo?.transporter_name || 'Unknown Transporter';
                            const jobIdValue = jobInfo?.job_id || jobInfo?.id || '';

                            if (!transporterTmId || transporterTmId === 'NA') {
                                Alert.alert('Error', 'Transporter details incomplete. Cannot initiate IVR call.');
                                return;
                            }

                            const reqBody = {
                                user_id: String(item.driver_id),
                                user_name: item.name,
                                user_mobile: item.mobile,
                                user_tm_id: item.unique_id,
                                assigned_to: String(user?.id || 0),
                                assigned_name: user?.name || '',
                                assigned_number: user?.mobile || '',
                                did_number: IVR_CONFIG.getDidNumber(user?.emp_for),
                                process: 'Job Matching - Driver Con Call',
                                call_type: 'ivr_con_call',
                                job_id: jobIdValue,
                            };

                            console.log('[Job Applicants IVR Call] Payload:', JSON.stringify(reqBody, null, 2));
                            const response = await matchmakingTelecallingApi.leads.initiateIvrCall(reqBody);
                            console.log('[Job Applicants IVR Call] Response:', JSON.stringify(response.data, null, 2));

                            if (response.data?.success === false || !response.data?.success) {
                                if (response.data?.errors) {
                                    Alert.alert('Validation Error', response.data.message || 'Check console for details');
                                    return;
                                }
                                onShowPendingFeedback?.(response.data);
                                return;
                            }

                            if (response.success || response.data?.success) {
                                const callLogId = response.data?.call_log_id || response.data?.id;
                                const phoneToCall = response.data?.phone;

                                await savePendingFeedback({
                                    leadData: {
                                        id: item.driver_id,
                                        name: item.name,
                                        mobile: item.mobile,
                                        role: 'driver',
                                        tmid: item.unique_id,
                                        job_id: jobIdValue,
                                        job_title: jobInfo?.job_title,
                                        transporter_name: transporterName,
                                        transporter_tm_id: transporterTmId,
                                        match_status: matchRecord?.status || 'pending',
                                    },
                                    callType: 'ivr',
                                    timestamp: Date.now(),
                                    callLogId: String(callLogId),
                                });

                                if (phoneToCall) {
                                    Linking.openURL(`tel:${phoneToCall}`);
                                }

                                setTimeout(() => {
                                    navigation.navigate('ApplicantFeedback', {
                                        leadData: {
                                            id: item.driver_id,
                                            name: item.name,
                                            mobile: item.mobile,
                                            role: 'driver',
                                            tmid: item.unique_id,
                                            job_id: jobIdValue,
                                            job_title: jobInfo?.job_title,
                                            transporter_name: transporterName,
                                            transporter_tm_id: transporterTmId,
                                            transporter_id: jobInfo?.user_id_transporter || jobInfo?.user_id,
                                            transporter_mobile: jobInfo?.transporter_mobile,
                                            match_status: matchRecord?.status || 'pending',
                                        },
                                        callType: 'ivr',
                                        callLogId: String(callLogId),
                                        isJobMatching: true,
                                        isIvrCall: true,
                                        job_info: jobInfo,
                                    });
                                }, 800);
                            } else {
                                Alert.alert('Error', response.data?.message || 'Failed to initiate IVR call');
                            }
                        } catch (error) {
                            console.error('Error initiating IVR call:', error);
                            Alert.alert('Error', 'Failed to initiate IVR call. Please try again.');
                        }
                    }}
                >
                    <FontAwesome6 name="users" size={14} color="#3B82F6" iconStyle="solid" />
                    <Text style={styles.ivrConBtnText}>Con Call</Text>
                </TouchableOpacity>
            </View>

            {/* Pipeline Details Bottom Sheet Modal */}
            {showPipelineModal && (
                <Modal
                    visible={showPipelineModal}
                    transparent={true}
                    animationType="slide"
                    onRequestClose={() => setShowPipelineModal(false)}
                >
                    <View style={styles.modalOverlay}>
                        <TouchableOpacity
                            style={styles.modalOverlayTouchable}
                            activeOpacity={1}
                            onPress={() => setShowPipelineModal(false)}
                        />
                        <View
                            style={styles.pipelineModalContent}
                            key={modalKey}
                        >
                            {/* Modal Header */}
                            <View style={styles.pipelineModalHeader}>
                                <View style={styles.pipelineModalHandle} />
                                <View style={styles.pipelineModalTitleRow}>
                                    <Ionicons name="git-network" size={24} color="#10B981" />
                                    <Text style={styles.pipelineModalTitle}>Greenline Pipeline</Text>
                                </View>
                                <Text style={styles.pipelineModalSubtitle}>{item.name}</Text>
                            </View>

                            <ScrollView
                                key={`scroll-${showPipelineModal}`}
                                style={styles.pipelineModalScroll}
                                contentContainerStyle={styles.pipelineModalScrollContent}
                                showsVerticalScrollIndicator={true}
                                nestedScrollEnabled={true}
                            >
                                {/* Current Status */}
                                <View style={styles.pipelineCurrentStatus}>
                                    <Text style={styles.pipelineCurrentLabel}>CURRENT STATUS</Text>
                                    <View style={styles.pipelineCurrentBadge}>
                                        <View style={[styles.pipelineCurrentDot, {
                                            backgroundColor:
                                                item.pipeline_status === 'Applied' ? '#F59E0B' :
                                                    item.pipeline_status === 'Screening Completed' ? '#3B82F6' :
                                                        item.pipeline_status?.includes('Interview') ? '#8B5CF6' :
                                                            item.pipeline_status === 'Hired' ? '#10B981' : '#64748B'
                                        }]} />
                                        <Text style={styles.pipelineCurrentText}>{item.pipeline_status || 'N/A'}</Text>
                                    </View>
                                    {item.pipeline_detail && (
                                        <Text style={styles.pipelineCurrentDetail}>{item.pipeline_detail}</Text>
                                    )}
                                </View>

                                {/* Pipeline Steps */}
                                <View style={styles.pipelineSteps}>
                                    {/* Step 1: Application */}
                                    <View style={styles.pipelineStep}>
                                        <View style={styles.pipelineStepLeft}>
                                            <View style={[styles.pipelineStepIcon, { backgroundColor: '#10B981' }]}>
                                                <FontAwesome6 name="check" size={14} color="#FFFFFF" iconStyle="solid" />
                                            </View>
                                            <View style={styles.pipelineStepLine} />
                                        </View>
                                        <View style={styles.pipelineStepRight}>
                                            <Text style={styles.pipelineStepTitle}>Application Submitted</Text>
                                            <Text style={styles.pipelineStepTime}>{item.applied_at}</Text>
                                        </View>
                                    </View>

                                    {/* Step 2: Screening */}
                                    <View style={styles.pipelineStep}>
                                        <View style={styles.pipelineStepLeft}>
                                            <View style={[
                                                styles.pipelineStepIcon,
                                                { backgroundColor: item.screening ? '#10B981' : '#E2E8F0' }
                                            ]}>
                                                {item.screening ? (
                                                    <FontAwesome6 name="check" size={14} color="#FFFFFF" iconStyle="solid" />
                                                ) : (
                                                    <FontAwesome6 name="clipboard-check" size={14} color="#94A3B8" iconStyle="solid" />
                                                )}
                                            </View>
                                            <View style={styles.pipelineStepLine} />
                                        </View>
                                        <View style={styles.pipelineStepRight}>
                                            <Text style={styles.pipelineStepTitle}>Screening</Text>
                                            {item.screening ? (
                                                <View style={styles.pipelineStepDetails}>
                                                    <View style={styles.pipelineDetailRow}>
                                                        <Text style={styles.pipelineDetailLabel}>Score:</Text>
                                                        <Text style={styles.pipelineDetailValue}>{item.screening.result}%</Text>
                                                    </View>
                                                    <View style={styles.pipelineDetailRow}>
                                                        <Text style={styles.pipelineDetailLabel}>Status:</Text>
                                                        <View style={[styles.pipelineDetailBadge, {
                                                            backgroundColor: getStatusBadgeColor(item.screening.status).bg
                                                        }]}>
                                                            <Text style={[styles.pipelineDetailBadgeText, {
                                                                color: getStatusBadgeColor(item.screening.status).text
                                                            }]}>{item.screening.status}</Text>
                                                        </View>
                                                    </View>
                                                    <View style={styles.pipelineDetailRow}>
                                                        <Text style={styles.pipelineDetailLabel}>Telecaller:</Text>
                                                        <Text style={styles.pipelineDetailValue}>{item.screening.telecaller_status}</Text>
                                                    </View>
                                                    <Text style={styles.pipelineStepTime}>{item.screening.screened_at}</Text>
                                                </View>
                                            ) : (
                                                <Text style={styles.pipelineStepPending}>Pending</Text>
                                            )}
                                        </View>
                                    </View>

                                    {/* Step 3: Online Interview */}
                                    <View style={styles.pipelineStep}>
                                        <View style={styles.pipelineStepLeft}>
                                            <View style={[
                                                styles.pipelineStepIcon,
                                                { backgroundColor: item.interview?.online_interview_status ? '#10B981' : '#E2E8F0' }
                                            ]}>
                                                {item.interview?.online_interview_status ? (
                                                    <FontAwesome6 name="check" size={14} color="#FFFFFF" iconStyle="solid" />
                                                ) : (
                                                    <FontAwesome6 name="video" size={14} color="#94A3B8" iconStyle="solid" />
                                                )}
                                            </View>
                                            <View style={styles.pipelineStepLine} />
                                        </View>
                                        <View style={styles.pipelineStepRight}>
                                            <Text style={styles.pipelineStepTitle}>Online Interview</Text>
                                            {item.interview?.online_interview_timing ? (
                                                <View style={styles.pipelineStepDetails}>
                                                    <View style={styles.pipelineDetailRow}>
                                                        <Text style={styles.pipelineDetailLabel}>Scheduled:</Text>
                                                        <Text style={styles.pipelineDetailValue}>{item.interview.online_interview_timing}</Text>
                                                    </View>
                                                    <View style={styles.pipelineDetailRow}>
                                                        <Text style={styles.pipelineDetailLabel}>Status:</Text>
                                                        <View style={[styles.pipelineDetailBadge, {
                                                            backgroundColor: getStatusBadgeColor(item.interview.online_interview_status).bg
                                                        }]}>
                                                            <Text style={[styles.pipelineDetailBadgeText, {
                                                                color: getStatusBadgeColor(item.interview.online_interview_status).text
                                                            }]}>{item.interview.online_interview_status}</Text>
                                                        </View>
                                                    </View>

                                                    {/* Reschedule Status - Show if driver requested reschedule AND status is pending */}
                                                    {item.interview.online_current_action === 'schedule_requested' && item.interview.online_interview_status === 'pending' && (
                                                        <View style={styles.pipelineDetailRow}>
                                                            <Text style={styles.pipelineDetailLabel}>Action:</Text>
                                                            <Text style={[styles.pipelineDetailValue, { color: '#F59E0B', fontStyle: 'italic' }]}>
                                                                Rescheduled applied from driver side. waiting for update.
                                                            </Text>
                                                        </View>
                                                    )}

                                                    {/* Interview Action Buttons - Show if status is pending */}
                                                    {item.interview.online_interview_status === 'pending' && (
                                                        <View style={styles.rescheduleButtonsRow}>
                                                            <TouchableOpacity
                                                                style={styles.rescheduleButton}
                                                                onPress={async () => {
                                                                    try {
                                                                        const response = await matchmakingTelecallingApi.interview.action({
                                                                            interview_id: item.interview.id,
                                                                            type: 'online',
                                                                            action: 'schedule_requested'
                                                                        });

                                                                        if (response.data?.status || response.success) {
                                                                            Alert.alert('Success', 'Reschedule request sent successfully');
                                                                            // Refresh the data
                                                                            onRefresh?.();
                                                                        } else {
                                                                            Alert.alert('Error', response.data?.message || 'Failed to send reschedule request');
                                                                        }
                                                                    } catch (error) {
                                                                        console.error('Error requesting reschedule:', error);
                                                                        Alert.alert('Error', 'Failed to send reschedule request');
                                                                    }
                                                                }}
                                                            >
                                                                <FontAwesome6 name="calendar-days" size={12} color="#3B82F6" iconStyle="solid" />
                                                                <Text style={styles.rescheduleButtonText}>Request Reschedule</Text>
                                                            </TouchableOpacity>

                                                            <TouchableOpacity
                                                                style={styles.rescheduleButton}
                                                                onPress={() => openDatePicker('online')}
                                                            >
                                                                <FontAwesome6 name="clock" size={12} color="#3B82F6" iconStyle="solid" />
                                                                <Text style={styles.rescheduleButtonText}>Update Time</Text>
                                                            </TouchableOpacity>
                                                        </View>
                                                    )}
                                                </View>
                                            ) : (
                                                <Text style={styles.pipelineStepPending}>Pending</Text>
                                            )}
                                        </View>
                                    </View>

                                    {/* Step 4: Physical Interview */}
                                    <View style={styles.pipelineStep}>
                                        <View style={styles.pipelineStepLeft}>
                                            <View style={[
                                                styles.pipelineStepIcon,
                                                { backgroundColor: item.interview?.physical_interview_status ? '#10B981' : '#E2E8F0' }
                                            ]}>
                                                {item.interview?.physical_interview_status ? (
                                                    <FontAwesome6 name="check" size={14} color="#FFFFFF" iconStyle="solid" />
                                                ) : (
                                                    <FontAwesome6 name="handshake" size={14} color="#94A3B8" iconStyle="solid" />
                                                )}
                                            </View>
                                        </View>
                                        <View style={styles.pipelineStepRight}>
                                            <Text style={styles.pipelineStepTitle}>Physical Interview</Text>
                                            {item.interview?.physical_interview_start ? (
                                                <View style={styles.pipelineStepDetails}>
                                                    <View style={styles.pipelineDetailRow}>
                                                        <Text style={styles.pipelineDetailLabel}>Period:</Text>
                                                        <Text style={styles.pipelineDetailValue}>
                                                            {item.interview.physical_interview_start} to {item.interview.physical_interview_end}
                                                        </Text>
                                                    </View>

                                                    {/* Location - Show if available */}
                                                    {item.interview?.physical_interview_location && (
                                                        <View style={styles.pipelineDetailRow}>
                                                            <Text style={styles.pipelineDetailLabel}>Location:</Text>
                                                            <Text style={styles.pipelineDetailValue} numberOfLines={6}>
                                                                {item.interview.physical_interview_location}
                                                            </Text>
                                                        </View>
                                                    )}

                                                    <View style={styles.pipelineDetailRow}>
                                                        <Text style={styles.pipelineDetailLabel}>Status:</Text>
                                                        <View style={[styles.pipelineDetailBadge, {
                                                            backgroundColor: getStatusBadgeColor(item.interview.physical_interview_status).bg
                                                        }]}>
                                                            <Text style={[styles.pipelineDetailBadgeText, {
                                                                color: getStatusBadgeColor(item.interview.physical_interview_status).text
                                                            }]}>{item.interview.physical_interview_status}</Text>
                                                        </View>
                                                    </View>

                                                    {/* Reschedule Status - Show if driver requested reschedule AND status is pending */}
                                                    {item.interview.physical_current_action === 'schedule_requested' && item.interview.physical_interview_status === 'pending' && (
                                                        <View style={styles.pipelineDetailRow}>
                                                            <Text style={styles.pipelineDetailLabel}>Action:</Text>
                                                            <Text style={[styles.pipelineDetailValue, { color: '#F59E0B', fontStyle: 'italic' }]}>
                                                                Rescheduled applied from driver side. waiting for update.
                                                            </Text>
                                                        </View>
                                                    )}

                                                    {/* Interview Action Buttons - Show if status is pending */}
                                                    {item.interview.physical_interview_status === 'pending' && (
                                                        <View style={styles.rescheduleButtonsRow}>
                                                            <TouchableOpacity
                                                                style={styles.rescheduleButton}
                                                                onPress={async () => {
                                                                    try {
                                                                        const response = await matchmakingTelecallingApi.interview.action({
                                                                            interview_id: item.interview.id,
                                                                            type: 'physical',
                                                                            action: 'schedule_requested'
                                                                        });

                                                                        if (response.data?.status || response.success) {
                                                                            Alert.alert('Success', 'Reschedule request sent successfully');
                                                                            // Refresh the data
                                                                            onRefresh?.();
                                                                        } else {
                                                                            Alert.alert('Error', response.data?.message || 'Failed to send reschedule request');
                                                                        }
                                                                    } catch (error) {
                                                                        console.error('Error requesting reschedule:', error);
                                                                        Alert.alert('Error', 'Failed to send reschedule request');
                                                                    }
                                                                }}
                                                            >
                                                                <FontAwesome6 name="calendar-days" size={12} color="#3B82F6" iconStyle="solid" />
                                                                <Text style={styles.rescheduleButtonText}>Request Reschedule</Text>
                                                            </TouchableOpacity>

                                                            <TouchableOpacity
                                                                style={styles.rescheduleButton}
                                                                onPress={() => openDatePicker('physical')}
                                                            >
                                                                <FontAwesome6 name="clock" size={12} color="#3B82F6" iconStyle="solid" />
                                                                <Text style={styles.rescheduleButtonText}>Update Time</Text>
                                                            </TouchableOpacity>
                                                        </View>
                                                    )}
                                                </View>
                                            ) : (
                                                <Text style={styles.pipelineStepPending}>Pending</Text>
                                            )}
                                        </View>
                                    </View>
                                </View>
                            </ScrollView>

                            {/* Close Button - Fixed at bottom */}
                            <View style={styles.pipelineModalFooter}>
                                <TouchableOpacity
                                    style={styles.pipelineModalCloseBtn}
                                    onPress={() => setShowPipelineModal(false)}
                                >
                                    <Text style={styles.pipelineModalCloseBtnText}>Close</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </Modal>
            )}

            {/* Custom Date Time Picker */}
            <Modal
                visible={showCustomDatePicker}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowCustomDatePicker(false)}
            >
                <View style={styles.customDatePickerModal}>
                    <View style={styles.customDatePickerContainer}>
                        <View style={styles.customDatePickerHeader}>
                            <Text style={styles.customDatePickerTitle}>
                                {interviewType === 'online' ? 'Schedule Online Interview' : 'Schedule Physical Interview'}
                            </Text>
                            <TouchableOpacity
                                style={styles.customDatePickerClose}
                                onPress={() => setShowCustomDatePicker(false)}
                            >
                                <Ionicons name="close" size={24} color="#64748B" />
                            </TouchableOpacity>
                        </View>

                        {/* Date Input */}
                        <View style={styles.dateInputContainer}>
                            <Text style={styles.dateInputLabel}>Date</Text>
                            <TouchableOpacity
                                style={styles.dateInput}
                                onPress={() => {
                                    setDatePickerMode('date');
                                    setSelectedDate(selectedDateForCustom);
                                    setShowDatePicker(true);
                                }}
                            >
                                <Text style={styles.dateInputText}>
                                    {formatDateForDisplay(selectedDateForCustom)}
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {/* Time Input */}
                        <View style={styles.timeInputContainer}>
                            <Text style={styles.timeInputLabel}>Time</Text>
                            <TouchableOpacity style={styles.timeInput}>
                                <Text style={styles.timeInputText}>{selectedTimeForCustom}</Text>
                                <Ionicons name="chevron-down" size={20} color="#64748B" />
                            </TouchableOpacity>

                            {/* Time Picker List */}
                            <ScrollView style={styles.timePickerContainer} showsVerticalScrollIndicator={false}>
                                {generateTimeSlots().map((timeSlot, index) => (
                                    <TouchableOpacity
                                        key={index}
                                        style={[
                                            styles.timeSlot,
                                            selectedTimeForCustom === timeSlot.time12 && styles.timeSlotSelected
                                        ]}
                                        onPress={() => setSelectedTimeForCustom(timeSlot.time12)}
                                    >
                                        <Text style={[
                                            styles.timeSlotText,
                                            selectedTimeForCustom === timeSlot.time12 && styles.timeSlotTextSelected
                                        ]}>
                                            {timeSlot.time12}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </ScrollView>
                        </View>

                        {/* Buttons */}
                        <View style={styles.customDatePickerButtons}>
                            <TouchableOpacity
                                style={[styles.customDatePickerButton, styles.customDatePickerCancelButton]}
                                onPress={() => setShowCustomDatePicker(false)}
                            >
                                <Text style={[styles.customDatePickerButtonText, styles.customDatePickerCancelText]}>
                                    Cancel
                                </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.customDatePickerButton, styles.customDatePickerConfirmButton]}
                                onPress={handleCustomDateTimeConfirm}
                            >
                                <Text style={[styles.customDatePickerButtonText, styles.customDatePickerConfirmText]}>
                                    Confirm
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Native Date Picker (for date selection only) */}
            {showDatePicker && (
                <DateTimePicker
                    value={selectedDate}
                    mode={datePickerMode}
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={(event, date) => {
                        setShowDatePicker(false);
                        if (date) {
                            setSelectedDateForCustom(date);
                        }
                    }}
                />
            )}

            {/* Status Update Modal */}
            <Modal
                visible={showStatusModal}
                transparent={true}
                animationType="fade"
                onRequestClose={() => setShowStatusModal(false)}
            >
                <View style={styles.statusModalOverlay}>
                    <View style={styles.statusModalContent}>
                        <Text style={styles.statusModalTitle}>Update Applicant Status</Text>
                        <Text style={styles.statusModalSubtitle}>{item.name}</Text>

                        <View style={styles.statusButtonsContainer}>
                            {['Pending', 'Selected', 'Not Selected', 'Rejected'].map((status) => (
                                <TouchableOpacity
                                    key={status}
                                    style={[
                                        styles.statusButton,
                                        selectedStatus === status && styles.statusButtonSelected,
                                        {
                                            borderColor: selectedStatus === status ? '#3B82F6' : '#E2E8F0',
                                            backgroundColor: selectedStatus === status ? '#EFF6FF' : '#FFFFFF'
                                        }
                                    ]}
                                    onPress={() => setSelectedStatus(status)}
                                >
                                    <View style={[
                                        styles.statusButtonRadio,
                                        selectedStatus === status && styles.statusButtonRadioSelected
                                    ]}>
                                        {selectedStatus === status && (
                                            <View style={styles.statusButtonRadioDot} />
                                        )}
                                    </View>
                                    <Text style={[
                                        styles.statusButtonText,
                                        selectedStatus === status && styles.statusButtonTextSelected
                                    ]}>
                                        {status}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <View style={styles.statusModalButtons}>
                            <TouchableOpacity
                                style={styles.statusModalCancelBtn}
                                onPress={() => {
                                    setShowStatusModal(false);
                                    setSelectedStatus(null);
                                }}
                            >
                                <Text style={styles.statusModalCancelBtnText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.statusModalConfirmBtn, (!selectedStatus || statusLoading) && styles.statusModalConfirmBtnDisabled]}
                                onPress={() => {
                                    if (selectedStatus) {
                                        Alert.alert('Confirm', `Update status to "${selectedStatus}"?`, [
                                            { text: 'Cancel', style: 'cancel' },
                                            {
                                                text: 'Confirm',
                                                onPress: async () => {
                                                    setStatusLoading(true);
                                                    try {
                                                        // Map status to API format
                                                        const statusMap: Record<string, string> = {
                                                            'Pending': 'pending',
                                                            'Selected': 'selected',
                                                            'Not Selected': 'not_selected',
                                                            'Rejected': 'rejected'
                                                        };

                                                        const jobIdValue = jobInfo?.job_id || jobInfo?.id || '';
                                                        const transporterTmId = jobInfo?.tm_user_id || jobInfo?.transporter_tm_id || jobInfo?.unique_id_transporter;
                                                        const transporterUserId = jobInfo?.user_id || jobInfo?.user_id_transporter || 0;

                                                        const requestBody = {
                                                            job_id: jobIdValue,
                                                            match_status: statusMap[selectedStatus],
                                                            transporter_id: transporterUserId,
                                                            transporter_tm_id: transporterTmId,
                                                            driver_id: item.driver_id,
                                                            driver_tm_id: item.unique_id,
                                                            assigned_to: user?.id,
                                                            assigned_name: user?.name
                                                        };

                                                        console.log('Status Update Request:', JSON.stringify(requestBody, null, 2));

                                                        const response = await matchmakingTelecallingApi.jobs.updateStatus(requestBody);

                                                        if (response.success || response.data?.success) {
                                                            Alert.alert('Success', response.data?.message || `Status updated to ${selectedStatus}`);
                                                            setShowStatusModal(false);
                                                            setSelectedStatus(null);
                                                            onRefresh?.();
                                                        } else {
                                                            Alert.alert('Error', response.data?.message || 'Failed to update status');
                                                        }
                                                    } catch (error: any) {
                                                        console.error('Error updating status:', error);
                                                        Alert.alert('Error', error.message || 'Failed to update status');
                                                    } finally {
                                                        setStatusLoading(false);
                                                    }
                                                }
                                            }
                                        ]);
                                    }
                                }}
                                disabled={!selectedStatus || statusLoading}
                            >
                                {statusLoading ? (
                                    <ActivityIndicator color="#FFFFFF" />
                                ) : (
                                    <Text style={styles.statusModalConfirmBtnText}>Confirm</Text>
                                )}
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
});

const JobApplicantsScreen = ({ navigation, route }: any) => {
    const { jobId, jobTitle, jobData } = route.params || {};

    const { user } = useAppSelector(state => state.auth);
    const { showTransporterCard, transporterData, driverFeedback } = useAppSelector(state => state.feedback);
    const [applicants, setApplicants] = useState<any[]>([]);
    const [matchMaking, setMatchMaking] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [searchTimeout, setSearchTimeout] = useState<any>(null);
    const [jobInfo, setJobInfo] = useState<any>(jobData || null);

    const [filterModalVisible, setFilterModalVisible] = useState(false);
    const [selectedFilter, setSelectedFilter] = useState('All');

    const filterOptions = [
        { label: 'All', icon: 'list-ul', color: '#64748B', apiStatus: undefined },
        { label: 'Pending Calls', icon: 'phone', color: '#F59E0B', apiStatus: 'pending_calls' },
        { label: 'Pending Screening', icon: 'clipboard-check', color: '#3B82F6', apiStatus: 'pending_screening' },
        { label: 'Screening Done', icon: 'check-box', color: '#3B82F6', apiStatus: 'screening_done' },
        { label: 'Online Interview', icon: 'video', color: '#8B5CF6', apiStatus: 'online_interview' },
        { label: 'Physical Interview', icon: 'handshake', color: '#10B981', apiStatus: 'physical_interview' },
        { label: 'Consent User', icon: 'crown', color: '#0EA5E9', apiStatus: 'consent_check' },
    ];

    const [cursor, setCursor] = useState<number | undefined>(undefined);
    const [hasMore, setHasMore] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [showPendingSheet, setShowPendingSheet] = useState(false);
    const [pendingFeedbackData, setPendingFeedbackData] = useState<any>(null);


    const fetchApplicants = useCallback(async (status?: string, isInitial = true) => {
        if (!jobId) {
            setError('Job ID not provided');
            setLoading(false);
            return;
        }

        if (isInitial && !refreshing) setLoading(true);
        if (!isInitial) setLoadingMore(true);
        setError(null);

        try {
            const params: any = status ? { status } : {};

            // Add search query if present
            if (searchQuery.trim() !== '') {
                params.search = searchQuery.trim();
            }

            // Add cursor for pagination if not initial fetch
            if (!isInitial && cursor) {
                params.cursor = cursor;
            }

            const response = await matchmakingTelecallingApi.jobs.getApplicants(jobId, params);

            if (response.success && response.data) {
                const newApplicants = response.data.data || [];

                if (isInitial) {
                    setApplicants(newApplicants);
                } else {
                    setApplicants(prev => [...prev, ...newApplicants]);
                }

                setMatchMaking(response.data.match_making || []);
                const apiJobInfo = response.data.job_info || null;

                const mergedJobInfo = {
                    ...(apiJobInfo || {}),
                    ...(jobData || {}),
                    job_id: jobData?.job_id || apiJobInfo?.job_id || jobId,
                    job_title: jobData?.job_title || apiJobInfo?.job_title || jobTitle,
                };

                setJobInfo(mergedJobInfo);

                // Update pagination info
                if (response.data.pagination) {
                    setCursor(response.data.pagination.next_cursor);
                    setHasMore(response.data.pagination.has_more || false);
                } else {
                    setHasMore(false);
                }

                // Fetch more details if needed
                if (!mergedJobInfo.tm_user_id) {
                    try {
                        const jobDetailsResponse = await matchmakingTelecallingApi.jobs.getById(jobId);
                        if (jobDetailsResponse.success && jobDetailsResponse.data) {
                            const detail = jobDetailsResponse.data.data || jobDetailsResponse.data;
                            setJobInfo((prev: any) => ({
                                ...prev,
                                ...detail
                            }));
                        }
                    } catch (e) {
                        console.log('Error fetching job details', e);
                    }
                }
            } else {
                setError(response.error || 'Failed to load applicants');
            }
        } catch (err: any) {
            setError(err.message || 'Error occurred while fetching');
        } finally {
            setLoading(false);
            setRefreshing(false);
            setLoadingMore(false);
        }
    }, [jobId, cursor, jobData, jobTitle, refreshing, searchQuery]);

    const handleRefresh = useCallback(() => {
        setRefreshing(true);
        const option = filterOptions.find(opt => opt.label === selectedFilter);
        fetchApplicants(option?.apiStatus);
    }, [selectedFilter, fetchApplicants]);

    useEffect(() => {
        const option = filterOptions.find(opt => opt.label === selectedFilter);
        fetchApplicants(option?.apiStatus);
    }, [selectedFilter]);

    // Handle search with debouncing
    useEffect(() => {
        // Clear previous timeout
        if (searchTimeout) {
            clearTimeout(searchTimeout);
        }

        // Set new timeout for search
        const timeout = setTimeout(() => {
            // Reset pagination and fetch with search
            setCursor(undefined);
            setHasMore(false);
            const option = filterOptions.find(opt => opt.label === selectedFilter);
            fetchApplicants(option?.apiStatus, true);
        }, 600); // Debounce for 600ms

        setSearchTimeout(timeout);

        return () => {
            if (timeout) {
                clearTimeout(timeout);
            }
        };
    }, [searchQuery]);

    if (loading && !refreshing) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                        <Ionicons name="arrow-back" size={24} color="#0F172A" />
                    </TouchableOpacity>
                    <View style={styles.headerTitleContainer}>
                        <Text style={styles.headerTitle}>Loading...</Text>
                    </View>
                </View>
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#3B82F6" />
                    <Text style={styles.loadingText}>Loading applicants...</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (error) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                        <Ionicons name="arrow-back" size={24} color="#0F172A" />
                    </TouchableOpacity>
                    <View style={styles.headerTitleContainer}>
                        <Text style={styles.headerTitle}>Error</Text>
                    </View>
                </View>
                <View style={styles.centerContainer}>
                    <Ionicons name="alert-circle-outline" size={64} color="#EF4444" />
                    <Text style={styles.errorText}>{error}</Text>
                    <TouchableOpacity style={styles.retryBtn} onPress={() => fetchApplicants()}>
                        <Text style={styles.retryBtnText}>Retry</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    const displayTitle = jobInfo?.job_title || jobTitle || 'Job Applicants';

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color="#0F172A" />
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle} numberOfLines={2}>{displayTitle}</Text>
                    <Text style={styles.headerSubtitle}>APPLICANT QUEUE</Text>
                </View>
                <TouchableOpacity onPress={() => setFilterModalVisible(true)}>
                    <FontAwesome6 name="sliders" size={18} color="#94A3B8" iconStyle="solid" />
                </TouchableOpacity>
            </View>

            <FlatList
                data={applicants}
                keyExtractor={(item) => item.application_id || item.driver_id}
                renderItem={({ item }) => {
                    const matchRecord = matchMaking.find(m =>
                        String(m.user_id_driver) === String(item.driver_id) ||
                        m.driver_tm_id === item.unique_id
                    );
                    return (
                        <LeadCard
                            item={item}
                            navigation={navigation}
                            user={user}
                            jobInfo={jobInfo}
                            matchRecord={matchRecord}
                            onRefresh={handleRefresh}
                            onShowPendingFeedback={(data: any) => {
                                setPendingFeedbackData(data);
                                setShowPendingSheet(true);
                            }}
                            onOpenMap={(applicantItem) => {
                                navigation.navigate('ApplicantMap', { applicant: applicantItem });
                            }}
                        />
                    );
                }}
                contentContainerStyle={styles.listContent}
                refreshing={refreshing}
                onRefresh={handleRefresh}
                onEndReached={() => {
                    if (!loadingMore && hasMore && cursor) {
                        const option = filterOptions.find(opt => opt.label === selectedFilter);
                        fetchApplicants(option?.apiStatus, false);
                    }
                }}
                onEndReachedThreshold={0.5}
                ListFooterComponent={
                    loadingMore ? (
                        <View style={styles.centerContainer}>
                            <ActivityIndicator size="small" color={Colors.primary} />
                        </View>
                    ) : null
                }
                ListHeaderComponent={
                    <View>
                        {/* Transporter Info Card - From Redux (when driver wants to connect) */}
                        {showTransporterCard && transporterData && (
                            <View style={styles.transporterCard}>
                                <View style={styles.transporterCardLeft}>
                                    <View style={styles.transporterAvatarCircle}>
                                        <FontAwesome6 name="truck" size={16} color="#3B82F6" iconStyle="solid" />
                                    </View>
                                    <View style={styles.transporterCardInfo}>
                                        <Text style={styles.transporterCardName} numberOfLines={1}>
                                            {transporterData?.transporter_name || 'Transporter'}
                                        </Text>
                                        <Text style={styles.transporterCardId}>
                                            {transporterData?.transporter_tm_id || transporterData?.tmid || 'N/A'}
                                        </Text>
                                    </View>
                                </View>
                                <View style={styles.transporterCardActions}>
                                    <TouchableOpacity
                                        style={styles.transporterIvrBtn}
                                        onPress={async () => {
                                            try {
                                                const transporterTmId = transporterData?.transporter_tm_id || transporterData?.tmid;
                                                const transporterUserId = transporterData?.id || driverFeedback?.leadData?.user_id || 0;
                                                const transporterName = transporterData?.transporter_name || 'Unknown Transporter';
                                                const transporterMobile = transporterData?.transporter_mobile || transporterData?.mobile || '';
                                                const jobIdValue = driverFeedback?.jobId || '';

                                                const transporterConCallRequestBody = {
                                                    user_id: String(transporterUserId),
                                                    user_tm_id: transporterTmId,
                                                    user_name: transporterName,
                                                    user_mobile: transporterMobile,
                                                    assigned_to: String(user?.id || 0),
                                                    assigned_name: user?.name || '',
                                                    assigned_number: user?.mobile || '',
                                                    job_id: String(jobIdValue),
                                                    did_number: IVR_CONFIG.getDidNumber('match-making'),
                                                    process: 'Job Matching - Transporter Con Call',
                                                    call_type: 'ivr_con_call',
                                                };

                                                console.log('Con Call Request Body (Transporter from Redux):', JSON.stringify(transporterConCallRequestBody, null, 2));

                                                const response = await matchmakingTelecallingApi.leads.initiateIvrCall(transporterConCallRequestBody);

                                                if (response.data?.success === false || !response.data?.success) {
                                                    if (response.data?.errors) {
                                                        Alert.alert('Validation Error', response.data.message || 'Check console for details');
                                                        return;
                                                    }
                                                    setPendingFeedbackData(response.data);
                                                    setShowPendingSheet(true);
                                                    return;
                                                }

                                                const resData = response.data || response;

                                                const conCallLogId = resData?.call_log_id || resData?.data?.call_log_id || resData?.id;
                                                const phoneToCall = resData?.phone || resData?.data?.phone;

                                                if (phoneToCall) {
                                                    const dialerNumber = String(phoneToCall).replace(/[^\d+]/g, '');
                                                    Linking.openURL(`tel:${dialerNumber}`);
                                                }

                                                // Navigate to transporter feedback first
                                                setTimeout(() => {
                                                    navigation.navigate('MatchmakingFeedback', {
                                                        leadData: {
                                                            id: transporterUserId,
                                                            name: transporterName,
                                                            mobile: transporterMobile,
                                                            role: 'transporter',
                                                            tmid: transporterTmId,
                                                            job_id: jobIdValue,
                                                            // Add transporter_id and transporter_mobile for ApplicantFeedbackScreen
                                                            transporter_id: transporterUserId,
                                                            transporter_mobile: transporterMobile,
                                                            transporter_name: transporterName,
                                                            transporter_tm_id: transporterTmId,
                                                        },
                                                        callType: 'ivr_con_call',
                                                        callLogId: String(conCallLogId || ''),
                                                        nextScreen: 'ApplicantFeedback',
                                                        isJobMatching: true,
                                                        isIvrCall: true,
                                                    });
                                                }, 1500);
                                            } catch (error) {
                                                console.error('Error initiating con call for transporter:', error);
                                                Alert.alert('Error', 'Failed to initiate con call. Please try again.');
                                            }
                                        }}
                                    >
                                        <FontAwesome6 name="users" size={15} color="#3B82F6" iconStyle="solid" />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        )}

                        {/* Transporter Info Card - From Job Info (original) */}
                        {!showTransporterCard && (jobInfo?.transporter_name || jobInfo?.tm_unique_id || jobInfo?.transporter_mobile) && (
                            <View style={styles.transporterCard}>
                                <View style={styles.transporterCardLeft}>
                                    <View style={styles.transporterAvatarCircle}>
                                        <FontAwesome6 name="truck" size={16} color="#3B82F6" iconStyle="solid" />
                                    </View>
                                    <View style={styles.transporterCardInfo}>
                                        <Text style={styles.transporterCardName} numberOfLines={1}>
                                            {jobInfo?.transporter_name || 'Transporter'}
                                        </Text>
                                        <Text style={styles.transporterCardId}>
                                            {jobInfo?.tm_unique_id || jobInfo?.transporter_tm_id || jobInfo?.tm_user_id || 'N/A'}
                                        </Text>
                                    </View>
                                </View>
                                <View style={styles.transporterCardActions}>

                                    <TouchableOpacity
                                        style={styles.transporterIvrBtn}
                                        onPress={async () => {
                                            try {
                                                const transporterTmId = jobInfo?.tm_user_id || jobInfo?.transporter_tm_id || jobInfo?.unique_id_transporter;
                                                const transporterUserId = jobInfo?.user_id || jobInfo?.user_id_transporter || 0;
                                                const transporterName = jobInfo?.transporter_name || 'Unknown Transporter';
                                                const transporterMobile = jobInfo?.transporter_mobile || '';
                                                const jobIdValue = jobInfo?.job_id || jobInfo?.id || '';

                                                const transporterIvrRequestBody = {
                                                    user_id: String(transporterUserId),
                                                    user_tm_id: transporterTmId,
                                                    user_name: transporterName,
                                                    user_mobile: transporterMobile,
                                                    assigned_to: String(user?.id || 0),
                                                    assigned_name: user?.name || '',
                                                    assigned_number: user?.mobile || '',
                                                    job_id: String(jobIdValue),
                                                    call_type: 'ivr_con_call',
                                                    did_number: IVR_CONFIG.getDidNumber('match-making'),
                                                    process: 'Job Matching - Transporter Con Call',
                                                };

                                                console.log('IVR Call Request Body (Transporter):', JSON.stringify(transporterIvrRequestBody, null, 2));

                                                const response = await matchmakingTelecallingApi.leads.initiateIvrCall(transporterIvrRequestBody);

                                                console.log('IVR Call Response (Transporter) FULL:', JSON.stringify(response, null, 2));
                                                console.log('IVR Call Response (Transporter) DATA:', JSON.stringify(response.data, null, 2));

                                                if (response.data?.success === false || !response.data?.success) {
                                                    if (response.data?.errors) {
                                                        Alert.alert('Validation Error', response.data.message || 'Check console for details');
                                                        return;
                                                    }
                                                    setPendingFeedbackData(response.data);
                                                    setShowPendingSheet(true);
                                                    return;
                                                }

                                                const resData = response.data || response;

                                                if (resData?.success === false) {
                                                    Alert.alert('Error', resData.message || 'Failed to initiate IVR call.');
                                                    return;
                                                }

                                                const ivrCallLogId = resData?.call_log_id || resData?.data?.call_log_id || resData?.id;
                                                const phoneToCall = resData?.phone || resData?.data?.phone;

                                                console.log('IVR Transporter - call_log_id:', ivrCallLogId);
                                                console.log('IVR Transporter - phone:', phoneToCall);

                                                // Open dialer FIRST
                                                if (phoneToCall) {
                                                    const dialerNumber = String(phoneToCall).replace(/[^\d+]/g, '');
                                                    const telUrl = `tel:${dialerNumber}`;
                                                    console.log('Opening dialer with:', telUrl);
                                                    try {
                                                        Linking.openURL(telUrl);
                                                    } catch (err) {
                                                        console.error('Failed to open dialer:', err);
                                                        Alert.alert('Dialer Error', `Could not open dialer for: ${dialerNumber}`);
                                                    }
                                                } else {
                                                    console.warn('No phone number returned from IVR API');
                                                    Alert.alert('Error', 'Call log recorded, but no phone number was returned.');
                                                }

                                                // Save pending feedback in background
                                                savePendingFeedback({
                                                    leadData: {
                                                        id: transporterUserId,
                                                        name: transporterName,
                                                        mobile: transporterMobile,
                                                        role: 'transporter',
                                                        tmid: transporterTmId,
                                                        job_id: jobIdValue,
                                                        job_title: jobInfo?.job_title,
                                                        transporter_name: transporterName,
                                                        transporter_tm_id: transporterTmId,
                                                    },
                                                    callType: 'ivr',
                                                    timestamp: Date.now(),
                                                    callLogId: String(ivrCallLogId || ''),
                                                });

                                                // Navigate to feedback after dialer opens
                                                setTimeout(() => {
                                                    navigation.navigate('MatchmakingFeedback', {
                                                        leadData: {
                                                            id: transporterUserId,
                                                            name: transporterName,
                                                            mobile: transporterMobile,
                                                            role: 'transporter',
                                                            tmid: transporterTmId,
                                                            job_id: jobIdValue,
                                                            job_title: jobInfo?.job_title,
                                                            transporter_name: transporterName,
                                                            transporter_tm_id: transporterTmId,
                                                            transporter_id: transporterUserId,
                                                            transporter_mobile: transporterMobile,
                                                        },
                                                        callType: 'ivr',
                                                        callLogId: String(ivrCallLogId || ''),
                                                        nextScreen: 'ApplicantFeedback',
                                                        isJobMatching: true,
                                                        isIvrCall: true,
                                                    });
                                                }, 1500);
                                            } catch (error) {
                                                console.error('Error initiating IVR call for transporter:', error);
                                                Alert.alert('Error', 'Failed to initiate IVR call. Please try again.');
                                            }
                                        }}
                                    >
                                        <FontAwesome6 name="users" size={15} color="#3B82F6" iconStyle="solid" />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        )}
                        {/* Search Bar */}
                        <View style={styles.transporterCard}>
                            <View style={styles.searchBar}>
                                <Ionicons name="search" size={20} color="#94A3B8" />
                                <TextInput
                                    style={styles.searchInput}
                                    placeholder="Search by name, TMID, or mobile..."
                                    placeholderTextColor="#94A3B8"
                                    value={searchQuery}
                                    onChangeText={setSearchQuery}
                                />
                                {searchQuery !== '' && (
                                    <TouchableOpacity onPress={() => setSearchQuery('')}>
                                        <Ionicons name="close-circle" size={20} color="#94A3B8" />
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>
                        {/* List Title Row */}
                        <View style={styles.listHeader}>
                            <Text style={styles.listTitle}>
                                {selectedFilter === 'All' ? 'ALL APPLICANTS' : selectedFilter.toUpperCase()} ({applicants.length})
                            </Text>
                        </View>
                    </View>
                }
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Ionicons name="people-outline" size={64} color="#CBD5E1" />
                        <Text style={styles.emptyText}>No applicants found</Text>
                        <Text style={styles.emptySubtext}>Try changing the filter or refresh the list</Text>
                    </View>
                }
            />

            {/* Filter Modal */}
            <Modal
                visible={filterModalVisible}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setFilterModalVisible(false)}
            >
                <View style={styles.filterModalOverlay}>
                    <TouchableOpacity
                        style={styles.modalOverlayTouchable}
                        activeOpacity={1}
                        onPress={() => setFilterModalVisible(false)}
                    />
                    <View style={styles.filterModalContent}>
                        <View style={styles.filterHandle} />
                        <View style={styles.filterHeader}>
                            <Text style={styles.filterTitle}>Filter Applicants</Text>
                            <Text style={styles.filterSubtitle}>Select a stage to view applicants</Text>
                        </View>

                        <View style={styles.filterOptionsGrid}>
                            {filterOptions.map((option) => (
                                <TouchableOpacity
                                    key={option.label}
                                    style={[
                                        styles.filterOptionCard,
                                        selectedFilter === option.label && styles.filterOptionSelected
                                    ]}
                                    onPress={() => {
                                        setSelectedFilter(option.label);
                                        setFilterModalVisible(false);
                                    }}
                                >
                                    <View style={styles.filterIconContainer}>
                                        <FontAwesome6
                                            name={option.icon as any}
                                            size={18}
                                            color={selectedFilter === option.label ? "#3B82F6" : option.color}
                                            iconStyle="solid"
                                        />
                                    </View>
                                    <Text style={[
                                        styles.filterOptionLabel,
                                        selectedFilter === option.label && styles.filterOptionLabelSelected
                                    ]}>
                                        {option.label}
                                    </Text>
                                    {selectedFilter === option.label && (
                                        <View style={styles.filterCheckmark}>
                                            <Ionicons name="checkmark" size={16} color="#FFFFFF" />
                                        </View>
                                    )}
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>
                </View>
            </Modal>
            {/* Pending Feedback Bottom Sheet */}
            <Modal
                visible={showPendingSheet}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setShowPendingSheet(false)}
            >
                <TouchableOpacity
                    style={styles.pendingSheetOverlay}
                    activeOpacity={1}
                    onPress={() => setShowPendingSheet(false)}
                >
                    <View style={styles.pendingSheetContent} onStartShouldSetResponder={() => true}>
                        <View style={styles.handleBar} />

                        <View style={styles.pendingSheetHeader}>
                            <Ionicons name="warning" size={24} color="#F59E0B" />
                            <Text style={styles.pendingSheetTitle}>Pending Feedback</Text>
                        </View>

                        <Text style={styles.pendingMessage}>
                            {pendingFeedbackData?.message || 'Please submit feedback for the previous call before initiating a new call.'}
                        </Text>

                        {pendingFeedbackData?.data?.user_data && (
                            <View style={styles.userInfoCard}>
                                <Text style={styles.userInfoLabel}>User Details</Text>
                                <View style={styles.userInfoRow}>
                                    <Text style={styles.userInfoKey}>Name:</Text>
                                    <Text style={styles.userInfoValue}>{pendingFeedbackData.data.user_data.name}</Text>
                                </View>
                                <View style={styles.userInfoRow}>
                                    <Text style={styles.userInfoKey}>TMID:</Text>
                                    <Text style={styles.userInfoValue}>{pendingFeedbackData.data.user_data.unique_id}</Text>
                                </View>
                                <View style={styles.userInfoRow}>
                                    <Text style={styles.userInfoKey}>Mobile:</Text>
                                    <Text style={styles.userInfoValue}>{pendingFeedbackData.data.user_data.mobile}</Text>
                                </View>
                                <View style={styles.userInfoRow}>
                                    <Text style={styles.userInfoKey}>Role:</Text>
                                    <Text style={[styles.userInfoValue, styles.roleText]}>
                                        {pendingFeedbackData.data.user_data.role?.toUpperCase()}
                                    </Text>
                                </View>
                            </View>
                        )}

                        {pendingFeedbackData?.data?.last_call_data?.[0] && (
                            <View style={styles.callInfoCard}>
                                <Text style={styles.callInfoLabel}>Last Call Details</Text>
                                <View style={styles.callInfoRow}>
                                    <Text style={styles.callInfoKey}>Call ID:</Text>
                                    <Text style={styles.callInfoValue}>#{pendingFeedbackData.data.last_call_data[0].id}</Text>
                                </View>
                                <View style={styles.callInfoRow}>
                                    <Text style={styles.callInfoKey}>Process:</Text>
                                    <Text style={styles.callInfoValue}>{pendingFeedbackData.data.last_call_data[0].process}</Text>
                                </View>
                                <View style={styles.callInfoRow}>
                                    <Text style={styles.callInfoKey}>Created:</Text>
                                    <Text style={styles.callInfoValue}>{pendingFeedbackData.data.last_call_data[0].created_at}</Text>
                                </View>
                            </View>
                        )}

                        <TouchableOpacity
                            style={styles.submitNowBtn}
                            onPress={() => {
                                setShowPendingSheet(false);
                                
                                setTimeout(() => {
                                    const userData = pendingFeedbackData?.data?.user_data;
                                    const lastCall = pendingFeedbackData?.data?.last_call_data?.[0];
                                    const callHistoryId = pendingFeedbackData?.data?.pending_call_history_id;

                                    const leadData = userData ? {
                                        id: userData.id,
                                        name: userData.name,
                                        mobile: userData.mobile,
                                        role: userData.role,
                                        tmid: userData.unique_id,
                                    } : (lastCall ? {
                                        id: lastCall.user_id || 0,
                                        name: lastCall.user_name || 'Unknown',
                                        mobile: lastCall.user_mobile || lastCall.phone || '',
                                        role: 'driver',
                                        tmid: lastCall.user_tm_id || '',
                                    } : null);

                                    if (!leadData) return;

                                    const lastCallProcess = lastCall?.process?.toLowerCase() || '';
                                    const isIvrCallResumed = lastCallProcess.includes('ivr') ||
                                        lastCallProcess.includes('con call') ||
                                        lastCallProcess.includes('onboarding') ||
                                        lastCall?.call_type === 'ivr';

                                    const isSocialMedia = lastCallProcess.includes('social') || 
                                                        lastCallProcess.includes('facebook') || 
                                                        lastCallProcess.includes('instagram') ||
                                                        lastCallProcess.includes('whatsapp');

                                    const isJobBrief = lastCallProcess.includes('job brief') || 
                                                     lastCallProcess.includes('briefing');

                                    const targetScreen = isSocialMedia ? 'CallFeedback' : 
                                                       (leadData.role?.toLowerCase() === 'driver' ? 'ApplicantFeedback' : 'MatchmakingFeedback');
                                    
                                    const callId = lastCall?.id || callHistoryId;

                                    console.log('JobApplicantsScreen: Redirecting to feedback', {
                                        targetScreen,
                                        leadData,
                                        callId,
                                        isIvrCallResumed
                                    });

                                    navigation.navigate(targetScreen as any, {
                                        leadData,
                                        callType: isIvrCallResumed ? 'ivr' : 'manual',
                                        callHistoryId: String(callId || ''),
                                        callLogId: String(callId || ''),
                                        matchId: String(callId || ''),
                                        isIvrCall: isIvrCallResumed,
                                        isSocialMedia,
                                        isJobBriefCall: isJobBrief,
                                        isJobMatching: !isSocialMedia && !isJobBrief,
                                        returnRoute: isSocialMedia ? 'social_modal' : undefined
                                    });
                                }, 300);
                            }}
                        >
                            <Ionicons name="chatbubble-ellipses" size={18} color="#FFFFFF" />
                            <Text style={styles.submitNowText}>Submit Feedback Now</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.cancelPendingBtn}
                            onPress={() => setShowPendingSheet(false)}
                        >
                            <Text style={styles.cancelPendingText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>

        </SafeAreaView>
    );
};


export default JobApplicantsScreen;
