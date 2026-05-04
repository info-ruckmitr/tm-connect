import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    StatusBar,
    ActivityIndicator,
    Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Ionicons from '@react-native-vector-icons/ionicons';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import { Colors } from '../../theme/colors';
import { matchmakingTelecallingApi } from '../../services/api';

interface ScreeningResultsScreenProps {
    navigation: any;
    route: any;
}

interface ScreeningData {
    id: string;
    user_id: string;
    unique_id: string;
    screened_by: string;
    screener: {
        id: string;
        name: string;
        mobile: string;
    };
    approved_by: string;
    approver: {
        id: string;
        name: string;
        mobile: string;
        unique_id: string;
    };
    result: string;
    final_status: string;
    status?: string;
    telecaller_status: string;
    telecaller_remarks: string | null;
    final_status_updated_at: string;
    status_updated_at?: string;
    telecaller_status_updated_at: string;
    screened_at: string;
    updated_at: string;
    physical_interview_availability: string;
    answers: Record<string, string>;
}

const SCREENING_QUESTIONS = [
    { id: 1, text: 'कृपया अपना पूरा नाम बताइए, जैसा कि आपके ड्राइविंग लाइसेंस में लिखा है।' },
    { id: 2, text: 'आपको ट्रेलर वाहन चलाने का कुल कितना वर्षों का अनुभव है? (कम से कम 3 वर्ष अनिवार्य)' },
    { id: 3, text: 'आपने किस प्रकार के ट्रेलर चलाए हैं? (कंटेनर, फ्लैटबेड, मल्टी-एक्सियल, टैंकर आदि)' },
    { id: 4, text: 'क्या आप वर्तमान में ट्रेलर चला रहे हैं? यदि नहीं, तो आख़िरी बार कब चलाया था?' },
    { id: 5, text: 'आपने आख़िरी बार किस ट्रांसपोर्टर या कंपनी के साथ काम किया था? उनके मालिक या सुपरवाइज़र का नाम बता सकते हैं?' },
    { id: 6, text: 'जिस ट्रेलर को आप आख़िरी बार चला रहे थे, उसका अनुमानित GVW (वजन क्षमता) कितना था?' },
    { id: 7, text: 'क्या आपके ड्राइविंग लाइसेंस, आधार कार्ड और पैन कार्ड में आपका नाम, पिता का नाम और जन्मनतिथि बिल्कुल एक जैसी है?' },
    { id: 8, text: 'क्या आपके सभी दस्तावेज़ (DL, आधार, पैन) वैध और मूल (Original) हैं?' },
    { id: 9, text: 'क्या आपको कभी किसी कंपनी ने दस्तावेज़ों में गड़बड़ी या वेरिफिकेशन फेल होने के कारण रिजेक्ट किया है?' },
    { id: 10, text: 'क्या आपको कभी किसी ट्रांसपोर्टर या कंपनी ने फाइन किया, सस्पेंड किया या ब्लैकलिस्ट किया है?' },
    { id: 11, text: 'क्या ट्रेलर चलाते समय आपका कभी कोई एक्सीडेंट हुआ है? यदि हाँ, तो कारण बताइए।' },
    { id: 12, text: 'क्या आप ग्रीनलाइन के सभी नियम और SOPs को सख्ती से फॉलो करने के लिए तैयार हैं, भले ही वे आपकी पुरानी कंपनी से अलग हों?' },
    { id: 13, text: 'क्या आप स्पीड लिमिट, रूट डिसिप्लिन और रेस्ट ऑवर्स जैसे नियमों का पालन करते हैं?' },
    { id: 14, text: 'क्या आप ग्रीनलाइन द्वारा बताए गए इंटरव्यू लोकेशन पर उसी तय तारीख़ को रिपोर्ट करने के लिए पूरी तरह तैयार हैं?' },
    { id: 15, text: 'क्या कोई मेडिकल, पारिवारिक या व्यक्तिगत समस्या है, जिससे आप तय तारीख़ पर रिपोर्ट नहीं कर पाएंगे?' },
    { id: 16, text: 'क्या आप इंटरव्यू के बाद आपको दिए गए किसी भी रूट पर गाड़ी चलाने के लिए तैयार हैं?' },
    { id: 17, text: 'क्या आप लंबी दूरी, नाइट ड्राइविंग और इंटरस्टेट रूट्स पर काम करने के लिए तैयार हैं?' },
    { id: 18, text: 'अगर अचानक रूट या वाहन बदल दिया जाए, तो आप सामान्यतः कैसे प्रतिक्रिया देते हैं?' },
    { id: 19, text: 'क्या आपको कोई मेडिकल समस्या है जैसे आंखों की कमजोरी, BP, डायबिटीज, कमर दर्द आदि, जो लंबी दूरी की ड्राइविंग को प्रभावित कर सकती है?' },
    { id: 20, text: 'क्या आपने पिछले 12 महीनों में कोई मेडिकल फिटनेस चेकअप करवाया है?' },
    { id: 21, text: 'क्या आपके पास स्मार्टफोन है जिसमें कैमरा, इंटरनेट और वीडियो कॉलिंग की सुविधा है?' },
    { id: 22, text: 'क्या आप ग्रीनलाइन अधिकारियों के साथ जब भी कहा जाए, वीडियो इंटरव्यू देने के लिए तैयार हैं?' },
    { id: 23, text: 'क्या आप इंटरव्यू और ऑनबोर्डिंग प्रक्रिया के दौरान अपना फोन चालू और reachable रखेंगे?' },
    { id: 24, text: 'क्या आप मोबाइल ऐप के ज़रिए हाज़िरी, ट्रिप अपडेट या डॉक्यूमेंट अपलोड करने में सहज हैं?' },
    { id: 25, text: 'क्या आप अपने ID, कोर्ट चेक और एड्रेस वेरिफिकेशन से जुड़े OTP साझा करने के लिए सहमत हैं?' },
    { id: 26, text: 'क्या आप बैकग्राउंड वेरिफिकेशन (कोर्ट, पुलिस, एड्रेस चेक) के लिए अपनी पूरी सहमति देते हैं?' },
    { id: 27, text: 'क्या आपके ऊपर किसी ट्रांसपोर्टर से लिया हुआ कोई लोन या एडवांस है, जो जॉइनिंग में रुकावट बन सकता है?' },
    { id: 28, text: 'क्या आप कंपनी के सैलरी साइकिल (मासिक / पखवाड़ा) से सहज हैं, या आपको रोज़ाना एडवांस की आवश्यकता होती है?' },
    { id: 29, text: 'यदि ग्रीनलाइन द्वारा चयन हो जाता है, तो आप कितने दिनों में जॉइन कर सकते हैं?' },
    { id: 30, text: 'आप ग्रीनलाइन के साथ काम क्यों करना चाहते हैं, अपनी पिछली या मौजूदा कंपनी के बजाय?' },
    { id: 31, text: 'क्या आपने कभी बिना बताए बीच में नौकरी छोड़ी है? यदि हाँ, तो कारण क्या था?' },
    { id: 32, text: 'यदि चयन हो जाता है, तो क्या आप पक्का कमिट करते हैं कि इंटरव्यू या सिलेक्शन के बाद ड्रॉप नहीं करेंगे?' },
    { id: 33, text: 'क्या आवेदक की जन्म तिथि दस्तावेज़ों और कॉल के आधार पर सही लगती है?' },
];

const ScreeningResultsScreen = ({ navigation, route }: ScreeningResultsScreenProps) => {
    const { driverId, driverName, driverTmId } = route.params || {};
    const [screeningData, setScreeningData] = useState<ScreeningData | null>(null);
    const [loading, setLoading] = useState(true);
    const [expandedQuestions, setExpandedQuestions] = useState<Set<number>>(new Set());

    useEffect(() => {
        fetchScreeningResults();
    }, [driverId]);

    const fetchScreeningResults = async () => {
        try {
            setLoading(true);
            const response = await matchmakingTelecallingApi.screening.getResults(parseInt(driverId));

            if (response.data?.status && response.data?.data) {
                setScreeningData(response.data.data);
            } else {
                Alert.alert('Error', 'Failed to load screening results');
                navigation.goBack();
            }
        } catch (error: any) {
            console.error('Error fetching screening results:', error);
            Alert.alert('Error', error.message || 'Failed to load screening results');
            navigation.goBack();
        } finally {
            setLoading(false);
        }
    };

    const toggleQuestion = (questionId: number) => {
        const newExpanded = new Set(expandedQuestions);
        if (newExpanded.has(questionId)) {
            newExpanded.delete(questionId);
        } else {
            newExpanded.add(questionId);
        }
        setExpandedQuestions(newExpanded);
    };

    const getStatusColor = (status: string | undefined) => {
        if (!status) return { bg: '#F3F4F6', border: '#E5E7EB', text: '#374151', icon: 'information-circle' };
        const s = status.toLowerCase();
        if (s === 'accepted') return { bg: '#DCFCE7', border: '#BBF7D0', text: '#166534', icon: 'checkmark-circle' };
        if (s === 'rejected') return { bg: '#FEE2E2', border: '#FECACA', text: '#991B1B', icon: 'close-circle' };
        if (s === 'shortlisted') return { bg: '#FEF3C7', border: '#FCD34D', text: '#92400E', icon: 'alert-circle' };
        if (s === 'pending') return { bg: '#F3F4F6', border: '#E5E7EB', text: '#374151', icon: 'information-circle' };
        return { bg: '#F3F4F6', border: '#E5E7EB', text: '#374151', icon: 'information-circle' };
    };

    const getAnswerColor = (answer: string | undefined) => {
        if (!answer) return '#64748B';
        const ans = answer.toLowerCase();
        if (ans === 'yes') return '#10B981';
        if (ans === 'no') return '#EF4444';
        if (ans === 'maybe') return '#F59E0B';
        return '#64748B';
    };

    if (loading) {
        return (
            <SafeAreaView style={styles.container}>
                <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color={Colors.primary} />
                    <Text style={styles.loadingText}>Loading screening results...</Text>
                </View>
            </SafeAreaView>
        );
    }

    if (!screeningData) {
        return (
            <SafeAreaView style={styles.container}>
                <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
                <View style={styles.centerContainer}>
                    <Text style={styles.errorText}>No screening data found</Text>
                </View>
            </SafeAreaView>
        );
    }

    const statusColor = getStatusColor(screeningData?.final_status || screeningData?.status);

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity
                    style={styles.backBtn}
                    onPress={() => navigation.goBack()}
                >
                    <Ionicons name="chevron-back" size={24} color="#0F172A" />
                </TouchableOpacity>
                <View style={styles.headerTitleContainer}>
                    <Text style={styles.headerTitle}>Screening Results</Text>
                    <Text style={styles.headerSubtitle}>{driverName} · {driverTmId}</Text>
                </View>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Status Card */}
                <View style={[styles.statusCard, { backgroundColor: statusColor.bg, borderColor: statusColor.border }]}>
                    <View style={styles.statusHeader}>
                        <Ionicons name={statusColor.icon as any} size={28} color={statusColor.text} />
                        <View style={{ flex: 1, marginLeft: 12 }}>
                            <Text style={[styles.statusLabel, { color: statusColor.text }]}>
                                {(screeningData?.final_status || screeningData?.status || 'PENDING').toUpperCase()}
                            </Text>
                            <Text style={[styles.statusSubtext, { color: statusColor.text }]}>
                                Score: {screeningData?.result || '0'}%
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Info Cards */}
                <View style={styles.infoGrid}>
                    <View style={styles.infoCard}>
                        <Text style={styles.infoLabel}>SCREENED BY</Text>
                        <Text style={styles.infoValue}>{screeningData?.screener?.name || 'N/A'}</Text>
                        <View style={{ marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#E2E8F0' }}>
                            <Text style={styles.infoLabel}>TELECALLER STATUS</Text>
                            <Text style={[styles.infoValue, {
                                color: screeningData?.telecaller_status?.toLowerCase() === 'accepted' ? '#10B981' :
                                    screeningData?.telecaller_status?.toLowerCase() === 'rejected' ? '#EF4444' : '#F59E0B'
                            }]}>
                                {screeningData?.telecaller_status?.toUpperCase() || 'N/A'}
                            </Text>
                        </View>
                    </View>
                    <View style={styles.infoCard}>
                        <Text style={styles.infoLabel}>APPROVED BY</Text>
                        <Text style={styles.infoValue}>{screeningData?.approver?.name || 'N/A'}</Text>
                        <View style={{ marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#E2E8F0' }}>
                            <Text style={styles.infoLabel}>FINAL STATUS</Text>
                            <Text style={[styles.infoValue, {
                                color: screeningData?.final_status?.toLowerCase() === 'accepted' ? '#10B981' :
                                    screeningData?.final_status?.toLowerCase() === 'rejected' ? '#EF4444' : '#F59E0B'
                            }]}>
                                {screeningData?.final_status?.toUpperCase() || 'N/A'}
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Dates */}
                <View style={styles.datesCard}>
                    <View style={styles.dateRow}>
                        <FontAwesome6 name="calendar" size={14} color="#64748B" />
                        <View style={{ marginLeft: 10, flex: 1 }}>
                            <Text style={styles.dateLabel}>Screened At</Text>
                            <Text style={styles.dateValue}>{screeningData?.screened_at || 'N/A'}</Text>
                        </View>
                    </View>
                    <View style={styles.dateRow}>
                        <FontAwesome6 name="calendar" size={14} color="#64748B" />
                        <View style={{ marginLeft: 10, flex: 1 }}>
                            <Text style={styles.dateLabel}>Updated At</Text>
                            <Text style={styles.dateValue}>{screeningData?.updated_at || 'N/A'}</Text>
                        </View>
                    </View>
                    <View style={styles.dateRow}>
                        <FontAwesome6 name="clock" size={14} color="#3B82F6" />
                        <View style={{ marginLeft: 10, flex: 1 }}>
                            <Text style={styles.dateLabel}>Physical Interview Availability - TM</Text>
                            <Text style={[styles.dateValue, { color: '#3B82F6' }]}>{screeningData?.physical_interview_availability || 'N/A'}</Text>
                        </View>
                    </View>
                </View>

                {/* Remarks */}
                {screeningData?.telecaller_remarks && (
                    <View style={styles.remarksCard}>
                        <Text style={styles.remarksLabel}>REMARKS</Text>
                        <Text style={styles.remarksText}>{screeningData.telecaller_remarks}</Text>
                    </View>
                )}

                {/* Answers */}
                <View style={styles.answersSection}>
                    <Text style={styles.sectionTitle}>Screening Answers</Text>
                    {SCREENING_QUESTIONS.map((question) => {
                        const answerKey = `answer${question.id}`;
                        const answer = screeningData?.answers?.[answerKey];
                        const isExpanded = expandedQuestions.has(question.id);

                        return (
                            <TouchableOpacity
                                key={question.id}
                                style={styles.questionCard}
                                onPress={() => toggleQuestion(question.id)}
                            >
                                <View style={styles.questionHeader}>
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.questionNumber}>Q{question.id}</Text>
                                        <Text style={styles.questionText} numberOfLines={isExpanded ? 0 : 2}>
                                            {question.text}
                                        </Text>
                                    </View>
                                    <View style={[styles.answerBadge, { backgroundColor: getAnswerColor(answer) + '20' }]}>
                                        <Text style={[styles.answerText, { color: getAnswerColor(answer) }]}>
                                            {answer?.toUpperCase() || 'N/A'}
                                        </Text>
                                    </View>
                                </View>
                                {isExpanded && (
                                    <View style={styles.questionDetails}>
                                        <Text style={styles.questionFullText}>{question.text}</Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                        );
                    })}
                </View>

                <View style={{ height: 20 }} />
            </ScrollView>
        </SafeAreaView>
    );
};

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
    content: {
        flex: 1,
        paddingHorizontal: 16,
        paddingTop: 16,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 16,
        fontSize: 14,
        color: '#64748B',
        fontWeight: '600',
    },
    errorText: {
        fontSize: 16,
        color: '#64748B',
        fontWeight: '600',
    },
    statusCard: {
        backgroundColor: '#DCFCE7',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#BBF7D0',
    },
    statusHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statusLabel: {
        fontSize: 16,
        fontWeight: '800',
        color: '#166534',
    },
    statusSubtext: {
        fontSize: 12,
        fontWeight: '600',
        color: '#166534',
        marginTop: 4,
    },
    infoGrid: {
        flexDirection: 'row',
        gap: 12,
        marginBottom: 16,
    },
    infoCard: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    infoLabel: {
        fontSize: 10,
        fontWeight: '800',
        color: '#94A3B8',
        letterSpacing: 0.5,
        marginBottom: 8,
    },
    infoValue: {
        fontSize: 13,
        fontWeight: '700',
        color: '#0F172A',
    },
    infoSubtext: {
        fontSize: 11,
        color: '#64748B',
        marginTop: 4,
    },
    datesCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        gap: 12,
    },
    dateRow: {
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    dateLabel: {
        fontSize: 10,
        fontWeight: '600',
        color: '#94A3B8',
    },
    dateValue: {
        fontSize: 12,
        fontWeight: '600',
        color: '#0F172A',
        marginTop: 2,
    },
    remarksCard: {
        backgroundColor: '#FEF3C7',
        borderRadius: 12,
        padding: 12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#FCD34D',
    },
    remarksLabel: {
        fontSize: 10,
        fontWeight: '800',
        color: '#92400E',
        letterSpacing: 0.5,
        marginBottom: 8,
    },
    remarksText: {
        fontSize: 12,
        color: '#78350F',
        lineHeight: 18,
    },
    answersSection: {
        marginBottom: 16,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '800',
        color: '#0F172A',
        marginBottom: 12,
    },
    questionCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 12,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    questionHeader: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: 10,
    },
    questionNumber: {
        fontSize: 10,
        fontWeight: '800',
        color: '#3B82F6',
        marginBottom: 4,
    },
    questionText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#0F172A',
        lineHeight: 16,
    },
    answerBadge: {
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        minWidth: 50,
        alignItems: 'center',
    },
    answerText: {
        fontSize: 11,
        fontWeight: '700',
    },
    questionDetails: {
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
    },
    questionFullText: {
        fontSize: 12,
        color: '#64748B',
        lineHeight: 18,
    },
});

export default ScreeningResultsScreen;
