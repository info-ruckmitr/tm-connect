import React, { useState, useCallback, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    ScrollView,
    StatusBar,
    Alert,
    BackHandler,
    ActivityIndicator,
    Modal,
    Dimensions,
    Image,
    Platform,
    Linking,
    NativeModules,
    FlatList,
    PermissionsAndroid,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, StackActions } from '@react-navigation/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import { Colors } from '../../theme/colors';
import { useResponsiveScale } from '../../hooks/responsive';
import { clearPendingFeedback, getPendingFeedback } from '../../utils/feedbackHelper';
import { api, matchmakingTelecallingApi } from '../../services/api';
import { API_CONFIG } from '../../services/api/config';
import { useAppSelector } from '../../store';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface CallFeedbackScreenProps {
    navigation: any;
    route: any;
}

const STATUS_OPTIONS = [
    { id: 'connected', label: 'Connected', color: '#10B981', bgColor: '#F0FDF4', borderColor: '#BBF7D0' },
    { id: 'not_connected', label: 'Not Connected', color: '#F59E0B', bgColor: '#FFFBEB', borderColor: '#FEF3C7' },
    { id: 'callback', label: 'Call Back Later', color: '#3B82F6', bgColor: '#EFF6FF', borderColor: '#DBEAFE' },
];

const CONNECTED_SUB_OPTIONS = [
    'Agree for Subscription',
    'Agree for Subscription (Today)',
    'Agree for Subscription (Tomorrow)',
    'Already Subscribed',
    'App Issue',
    "Doesn't Understand App",
    'Driver - Cab | Bus',
    'Internet Issue - Low Speed',
    'Language Barrier',
    'Misbehave',
    'Need Load',
    'Needs Help in Profile',
    'Needs Job Urgently',
    'Neither Transporter nor Driver',
    'No Money',
    'Not Interested',
    'Ready for Interview',
    'Driver but Registered as Transporter',
    'Transporter but Registered as Driver',
    'Wants Demo Video',
    'Wants to Think Before Subscribing',
    'Will Subscribe Later (No specific time)',
    'Will Subscribe When Job Needed',
    'Subscription Done on Call',
    'Wrong Number',
    'Third Person Received - Asked to Call Later',
    'Others',
];

const NOT_CONNECTED_SUB_OPTIONS = [
    'Ringing - No Answer',
    'Switched Off',
    'Not Reachable',
    'Call Disconnected',
    'Number Busy',
];

const callback = [
    'Busy Right Now',
    'Call Tomorrow Morning',
    'Call In Evening',
    'Call After 2 Days'
]

interface Question {
    id: number;
    text: string;
    points?: number;
    expected?: 'Yes' | 'No';
    autoReject?: boolean;
}

interface Module {
    id: string;
    title: string;
    questions: Question[];
}

// Simplified Greenline screening questions
const GREENLINE_MODULES: Module[] = [
    {
        id: 'A',
        title: 'अनुभाग A: मूल जानकारी एवं अनुभव (Basic Profile & Experience)',
        questions: [
            { id: 1, text: '1. कृपया अपना पूरा नाम बताइए, जैसा कि आपके ड्राइविंग लाइसेंस में लिखा है।', expected: 'Yes' },
            { id: 2, text: '2. आपको ट्रेलर वाहन चलाने का कुल कितना वर्षों का अनुभव है? (कम से कम 3 वर्ष अनिवार्य)', points: 15, expected: 'Yes', autoReject: true },
            { id: 3, text: '3. आपने किस प्रकार के ट्रेलर चलाए हैं? (कंटेनर, फ्लैटबेड, मल्टी-एक्सियल, टैंकर आदि)', points: 5, expected: 'Yes' },
            { id: 4, text: '4. क्या आप वर्तमान में ट्रेलर चला रहे हैं? यदि नहीं, तो आख़िरी बार कब चलाया था?', expected: 'Yes' },
            { id: 5, text: '5. आपने आख़िरी बार किस ट्रांसपोर्टर या कंपनी के साथ काम किया था? उनके मालिक या सुपरवाइज़र का नाम बता सकते हैं?', expected: 'Yes' },
            { id: 6, text: '6. जिस ट्रेलर को आप आख़िरी बार चला रहे थे, उसका अनुमानित GVW (वजन क्षमता) कितना था?', points: 5, expected: 'Yes' },
        ]
    },
    {
        id: 'B',
        title: 'अनुभाग B: दस्तावेज़ एवं पहचान की समानता (Document Consistency – अनिवार्य)',
        questions: [
            { id: 7, text: '7. क्या आपके ड्राइविंग लाइसेंस, आधार कार्ड और पैन कार्ड में आपका नाम, पिता का नाम और जन्मनतिथि बिल्कुल एक जैसी है?', points: 15, expected: 'Yes', autoReject: true },
            { id: 8, text: '8. क्या आपके सभी दस्तावेज़ (DL, आधार, पैन) वैध और मूल (Original) हैं?', points: 5, expected: 'Yes', autoReject: true },
            { id: 9, text: '9. क्या आपको कभी किसी कंपनी ने दस्तावेज़ों में गड़बड़ी या वेरिफिकेशन फेल होने के कारण रिजेक्ट किया है?', expected: 'No' },
        ]
    },
    {
        id: 'C',
        title: 'अनुभाग C: अनुशासन, नियम और पृष्ठभूमि (Compliance & Background)',
        questions: [
            { id: 10, text: '10. क्या आपको कभी किसी ट्रांसपोर्टर या कंपनी ने फाइन किया, सस्पेंड किया या ब्लैकलिस्ट किया है?', points: 5, expected: 'No' },
            { id: 11, text: '11. क्या ट्रेलर चलाते समय आपका कभी कोई एक्सीडेंट हुआ है? यदि हाँ, तो कारण बताइए।', points: 5, expected: 'No' },
            { id: 12, text: '12. क्या आप ग्रीनलाइन के सभी नियम और SOPs को सख्ती से फॉलो करने के लिए तैयार हैं, भले ही वे आपकी पुरानी कंपनी से अलग हों?', points: 2.5, expected: 'Yes' },
            { id: 13, text: '13. क्या आप स्पीड लिमिट, रूट डिसिप्लिन और रेस्ट ऑवर्स जैसे नियमों का पालन करते हैं?', points: 2.5, expected: 'Yes' },
        ]
    },
    {
        id: 'D',
        title: 'अनुभाग D: लोकेशन, रूट और ऑपरेशन की तैयारी',
        questions: [
            { id: 14, text: '14. क्या आप ग्रीनलाइन द्वारा बताए गए इंटरव्यू लोकेशन पर उसी तय तारीख़ को रिपोर्ट करने के लिए पूरी तरह तैयार हैं?', points: 8, expected: 'Yes', autoReject: true },
            { id: 15, text: '15. क्या कोई मेडिकल, पारिवारिक या व्यक्तिगत समस्या है, जिससे आप तय तारीख़ पर रिपोर्ट नहीं कर पाएंगे?', expected: 'No' },
            { id: 16, text: '16. क्या आप इंटरव्यू के बाद आपको दिए गए किसी भी रूट पर गाड़ी चलाने के लिए तैयार हैं?', points: 2.5, expected: 'Yes' },
            { id: 17, text: '17. क्या आप लंबी दूरी, नाइट ड्राइविंग और इंटरस्टेट रूट्स पर काम करने के लिए तैयार हैं?', points: 2.5, expected: 'Yes' },
            { id: 18, text: '18. अगर अचानक रूट या वाहन बदल दिया जाए, तो आप सामान्यतः कैसे प्रतिक्रिया देते हैं?', points: 2, expected: 'Yes' },
        ]
    },
    {
        id: 'E',
        title: 'अनुभाग E: मेडिकल एवं फिटनेस',
        questions: [
            { id: 19, text: '19. क्या आपको कोई मेडिकल समस्या है जैसे आंखों की कमजोरी, BP, डायबिटीज, कमर दर्द आदि, जो लंबी दूरी की ड्राइविंग को प्रभावित कर सकती है?', expected: 'No' },
            { id: 20, text: '20. क्या आपने पिछले 12 महीनों में कोई मेडिकल फिटनेस चेकअप करवाया है?', expected: 'Yes' },
        ]
    },
    {
        id: 'F',
        title: 'अनुभाग F: टेक्नोलॉजी एवं इंटरव्यू की तैयारी',
        questions: [
            { id: 21, text: '21. क्या आपके पास स्मार्टफोन है जिसमें कैमरा, इंटरनेट और वीडियो कॉलिंग की सुविधा है?', points: 3, expected: 'Yes' },
            { id: 22, text: '22. क्या आप ग्रीनलाइन अधिकारियों के साथ जब भी कहा जाए, वीडियो इंटरव्यू देने के लिए तैयार हैं?', points: 3, expected: 'Yes' },
            { id: 23, text: '23. क्या आप इंटरव्यू और ऑनबोर्डिंग प्रक्रिया के दौरान अपना फोन चालू और reachable रखेंगे?', points: 2, expected: 'Yes' },
            { id: 24, text: '24. क्या आप मोबाइल ऐप के ज़रिए हाज़िरी, ट्रिप अपडेट या डॉक्यूमेंट अपलोड करने में सहज हैं?', points: 2, expected: 'Yes' },
        ]
    },
    {
        id: 'G',
        title: 'अनुभाग G: वेरिफिकेशन एवं सहमति (Mandatory Consent)',
        questions: [
            { id: 25, text: '25. क्या आप अपने ID, कोर्ट चेक और एड्रेस वेरिफिकेशन से जुड़े OTP साझा करने के लिए सहमत हैं?', points: 5, expected: 'Yes', autoReject: true },
            { id: 26, text: '26. क्या आप बैकग्राउंड वेरिफिकेशन (कोर्ट, पुलिस, एड्रेस चेक) के लिए अपनी पूरी सहमति देते हैं?', points: 5, expected: 'Yes', autoReject: true },
        ]
    },
    {
        id: 'H',
        title: 'अनुभाग H: वित्तीय स्थिति एवं स्थिरता',
        questions: [
            { id: 27, text: '27. क्या आपके ऊपर किसी ट्रांसपोर्टर से लिया हुआ कोई लोन या एडवांस है, जो जॉइनिंग में रुकावट बन सकता है?', expected: 'No' },
            { id: 28, text: '28. क्या आप कंपनी के सैलरी साइकिल (मासिक / पखवाड़ा) से सहज हैं, या आपको रोज़ाना एडवांस की आवश्यकता होती है?', expected: 'Yes' },
        ]
    },
    {
        id: 'I',
        title: 'अनुभाग I: गंभीरता और अंतिम प्रतिबद्धता',
        questions: [
            { id: 29, text: '29. यदि ग्रीनलाइन द्वारा चयन हो जाता है, तो आप कितने दिनों में जॉइन कर सकते हैं?', expected: 'Yes' },
            { id: 30, text: '30. आप ग्रीनलाइन के साथ काम क्यों करना चाहते हैं, अपनी पिछली या मौजूदा कंपनी के बजाय?', expected: 'Yes' },
            { id: 31, text: '31. क्या आपने कभी बिना बताए बीच में नौकरी छोड़ी है? यदि हाँ, तो कारण क्या था?', expected: 'No' },
            { id: 32, text: '32. यदि चयन हो जाता है, तो क्या आप पक्का कमिट करते हैं कि इंटरव्यू या सिलेक्शन के बाद ड्रॉप नहीं करेंगे?', points: 5, expected: 'Yes' },
        ]
    }
];


const CallFeedbackScreen = ({ navigation, route }: CallFeedbackScreenProps) => {
    const { scale } = useResponsiveScale();
    const { user } = useAppSelector(state => state.auth);
    const { leadData, callType, callHistoryId: routeCallHistoryId, callLogId: routeCallLogId, isSocialMedia, returnRoute, isIvrCall } = route.params || {};

    const [mainStatus, setMainStatus] = useState<string | null>(null);
    const [subStatus, setSubStatus] = useState<string | null>(null);
    const [remarks, setRemarks] = useState('');
    const [recording, setRecording] = useState<any>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [recordingsList, setRecordingsList] = useState<any[]>([]);
    const [showRecordingsModal, setShowRecordingsModal] = useState(false);
    const [isLoadingRecordings, setIsLoadingRecordings] = useState(false);
    const [recordingSearchQuery, setRecordingSearchQuery] = useState('');
    const [filteredRecordings, setFilteredRecordings] = useState<any[]>([]);

    // Greenline Modal State
    const [showGreenlineModal, setShowGreenlineModal] = useState(false);
    const [greenlineAnswers, setGreenlineAnswers] = useState<Record<number, 'Yes' | 'No'>>({});
    const [greenlineResult, setGreenlineResult] = useState<{
        score: number,
        decision: 'GREEN' | 'AMBER' | 'RED',
        status: 'pending' | 'accepted' | 'rejected' | 'shortlisted'
    } | null>(null);

    const [callHistoryId, setCallHistoryId] = useState<string | null>(routeCallHistoryId || null);
    const [callLogId, setCallLogId] = useState<string | null>(routeCallLogId || null);
    const [isSocialMediaLead, setIsSocialMediaLead] = useState<boolean>(isSocialMedia || false);

    const isManualCall = callType === 'manual' && !isIvrCall;

    // Load call history ID, call log ID, and social media flag from pending feedback if not provided in route
    useEffect(() => {
        const loadCallData = async () => {
            const pendingFeedback = await getPendingFeedback();
            if (!callHistoryId && pendingFeedback?.callHistoryId) {
                setCallHistoryId(pendingFeedback.callHistoryId);
            }
            if (!callLogId && pendingFeedback?.callLogId) {
                setCallLogId(pendingFeedback.callLogId);
            }
            if (pendingFeedback?.isSocialMedia) {
                setIsSocialMediaLead(pendingFeedback.isSocialMedia);
            }
        };
        loadCallData();
    }, [callHistoryId, callLogId]);

    // Disable hardware back button with focus-aware hook
    useFocusEffect(
        useCallback(() => {
            const onBackPress = () => {
                Alert.alert('Feedback Required', 'Please submit your call feedback before continuing.');
                return true;
            };

            const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);

            return () => subscription.remove();
        }, [])
    );

    const requestStoragePermissions = async () => {
        if (Platform.OS !== 'android') return true;
        try {
            if (Number(Platform.Version) >= 33) {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.READ_MEDIA_AUDIO
                );
                return granted === PermissionsAndroid.RESULTS.GRANTED;
            } else {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE
                );
                return granted === PermissionsAndroid.RESULTS.GRANTED;
            }
        } catch (err) {
            console.warn(err);
            return false;
        }
    };

    const handleUploadRecording = async () => {
        const hasPermission = await requestStoragePermissions();
        if (!hasPermission) {
            Alert.alert('Permission Denied', 'Storage permission is required to access call recordings.');
            return;
        }

        try {
            setIsLoadingRecordings(true);
            setRecordingSearchQuery('');
            setShowRecordingsModal(true);

            const { MusicLibrary } = NativeModules;
            if (!MusicLibrary) {
                Alert.alert('Error', 'Native module "MusicLibrary" not found.');
                setShowRecordingsModal(false);
                return;
            }

            const songs = await MusicLibrary.getSongs();
            console.log('Fetched recordings count:', songs.length);
            setRecordingsList(songs);
            setFilteredRecordings(songs);
        } catch (error) {
            console.error('Error fetching recordings:', error);
            Alert.alert('Error', 'Failed to access phone recordings. Please check permissions.');
            setShowRecordingsModal(false);
        } finally {
            setIsLoadingRecordings(false);
        }
    };

    // Filter recordings when search query changes
    useEffect(() => {
        if (recordingSearchQuery.trim() === '') {
            setFilteredRecordings(recordingsList);
        } else {
            const query = recordingSearchQuery.toLowerCase();
            const filtered = recordingsList.filter(rec =>
                (rec.title && rec.title.toLowerCase().includes(query)) ||
                (rec.folder && rec.folder.toLowerCase().includes(query))
            );
            setFilteredRecordings(filtered);
        }
    }, [recordingSearchQuery, recordingsList]);

    const handleSelectRecording = async (rec: any) => {
        try {
            const { MusicLibrary } = NativeModules;
            // Copy to app storage to ensure access during upload
            const safePath = await MusicLibrary.copyToAppStorage(rec.path);

            // Determine mimetype from extension
            const extension = rec.path.split('.').pop()?.toLowerCase() || 'mp3';
            let mimetype = 'audio/mpeg'; // default for mp3
            if (extension === 'wav') mimetype = 'audio/wav';
            else if (extension === 'ogg') mimetype = 'audio/ogg';
            else if (extension === 'm4a') mimetype = 'audio/x-m4a';
            else if (extension === 'mp3') mimetype = 'audio/mpeg';

            setRecording({
                name: rec.title ? `${rec.title}.${extension}` : `recording.${extension}`,
                size: rec.duration ? `${Math.round(rec.duration / 1000)}s` : 'Unknown',
                uri: `file://${safePath}`,
                type: mimetype,
            });
            setShowRecordingsModal(false);
        } catch (error) {
            console.error('Error selecting recording:', error);
            Alert.alert('Error', 'Failed to process selected file.');
        }
    };

    const calculateResult = (answers: Record<number, 'Yes' | 'No'>) => {
        let score = 0;
        let isAutoRejected = false;
        let hasMajorIssue = false; // For accident/blacklist logic

        GREENLINE_MODULES.forEach(module => {
            module.questions.forEach(q => {
                const answer = answers[q.id];

                // Auto-reject logic for critical questions
                if (q.autoReject && answer && answer !== q.expected) {
                    isAutoRejected = true;
                }

                // Capping logic for Major Accident / Misconduct (Amber or Reject)
                if ((q.id === 10 || q.id === 11) && answer && answer !== q.expected) {
                    hasMajorIssue = true;
                }

                if (q.points && answer === q.expected) {
                    score += q.points;
                }
            });
        });

        let decision: 'GREEN' | 'AMBER' | 'RED' = 'RED';

        if (isAutoRejected || score < 65) {
            decision = 'RED';
        } else if (score < 80 || hasMajorIssue) {
            decision = 'AMBER';
        } else {
            decision = 'GREEN';
        }

        return { score, decision };
    };

    const handleGreenlineSubmit = (selectedStatus?: 'pending' | 'accepted' | 'rejected' | 'shortlisted') => {
        // Check if all questions are answered
        const allAnswered = GREENLINE_MODULES.every(module =>
            module.questions.every(q => greenlineAnswers[q.id])
        );

        if (!allAnswered) {
            Alert.alert('Incomplete', 'Please answer all screening questions before submitting.');
            return;
        }

        const result = calculateResult(greenlineAnswers);

        // Use manual status if provided, otherwise infer from calculation
        const finalStatus = selectedStatus || (
            result.decision === 'RED' ? 'rejected' :
                result.decision === 'GREEN' ? 'accepted' : 'shortlisted'
        );

        setGreenlineResult({
            ...result,
            status: finalStatus
        });

        const decisionText = {
            'GREEN': 'Recommended (Pass)',
            'AMBER': 'Needs Review (Hold)',
            'RED': 'Rejected (Fail)'
        };

        Alert.alert(
            'Screening Complete',
            `Score: ${result.score}\nCalculated: ${decisionText[result.decision]}\nFinal Status: ${finalStatus.toUpperCase()}`,
            [{ text: 'OK', onPress: () => setShowGreenlineModal(false) }]
        );
    };



    const submitScreeningIfNeeded = async () => {
        if (subStatus === 'Interested in Greenline — following up with questions.' && greenlineResult) {
            try {
                const answersArray = Array(33).fill('no');
                GREENLINE_MODULES.forEach(module => {
                    module.questions.forEach(q => {
                        const ans = greenlineAnswers[q.id];
                        if (ans) {
                            answersArray[q.id] = ans.toLowerCase();
                        }
                    });
                });

                const screeningParams = {
                    screened_by: user?.id || 0,
                    user_id: parseInt(leadData?.id || '0'),
                    unique_id: leadData?.tmid || leadData?.unique_id || '',
                    status: greenlineResult.status,
                    answers: answersArray,
                    telecaller_remarks: remarks
                };

                await matchmakingTelecallingApi.screening.submit(screeningParams);
                console.log('Screening submitted successfully');
            } catch (err) {
                console.error('Error submitting screening:', err);
                // We don't block the main feedback success alert even if screening fails
            }
        }
    };


    const handleSubmit = async () => {
        if (!mainStatus) {
            Alert.alert('Selection Required', 'Please select a call status.');
            return;
        }

        if ((mainStatus === 'connected' || mainStatus === 'not_connected' || mainStatus === 'callback') && !subStatus) {
            Alert.alert('Detail Required', `Please select a ${mainStatus.replace('_', ' ')} feedback.`);
            return;
        }

        if (subStatus === 'Interested in Greenline — following up with questions.' && !greenlineResult) {
            Alert.alert('Screening Required', 'Please complete the Greenline screening questionnaire.');
            setShowGreenlineModal(true);
            return;
        }

        // Determine the unified call ID
        // manual→ id from callHistoryId, ivr → id from callLogId
        // Fallback to whichever is available to handle resumed feedback correctly
        const feedbackId = isManualCall
            ? (callHistoryId || callLogId)
            : (callLogId || callHistoryId);

        if (!feedbackId) {
            Alert.alert('Error', 'Call ID not found. Please try again.', [
                { text: 'OK', onPress: () => navigation.goBack() }
            ]);
            return;
        }

        // Rule: Manual calls REQUIRE a recording for 'connected' and 'callback' statuses 
        // Logic: Not required for 'not_connected' or IVR calls.
        if (isManualCall && (mainStatus === 'connected' || mainStatus === 'callback') && !recording) {
            Alert.alert('Recording Required', 'Please attach a call recording before submitting feedback for a manual call.');
            return;
        }

        const statusMap: Record<string, string> = {
            'connected': 'connected',
            'not_connected': 'not_connected',
            'callback': 'callback_later'
        };

        try {
            setIsSubmitting(true);

            console.log('[Feedback Submit] Using unified IVR update endpoint:', {
                id: String(feedbackId),
                call_status: statusMap[mainStatus] || mainStatus,
                call_feedbacks: subStatus || '',
                call_remarks: remarks,
                call_type: callType,
                has_recording: !!recording
            });

            const response = await api.leads.updateIvrCall({
                id: String(feedbackId),
                call_status: statusMap[mainStatus] || mainStatus,
                call_feedback: subStatus || '',
                call_feedbacks: subStatus || '',
                call_remarks: remarks,
                call_type: callType,
                call_recording: recording ? {
                    uri: recording.uri,
                    name: recording.name,
                    type: recording.type,
                } : undefined,
            });

            console.log('[Feedback Submit] Response:', JSON.stringify(response, null, 2));

            const isSuccess = response.success === true ||
                response.data?.success === true ||
                (response.data && !response.error && !response.data.error);

            if (isSuccess) {
                await submitScreeningIfNeeded();
                await clearPendingFeedback();

                Alert.alert('Success', 'Feedback submitted successfully.', [
                    {
                        text: 'OK',
                        onPress: () => {
                            if (returnRoute) {
                                // Define known tab screens for Matchmaking and Welcome roles
                                const tabScreens = [
                                    'Home', 'CallHistoryTab', 'Analytics', 'Queue', 'ProfileTab', // Matchmaking
                                    'pending_call', 'Performance', 'Trends', 'Profile' // Welcome
                                ];

                                if (tabScreens.includes(returnRoute)) {
                                    navigation.navigate('MainTabs', { screen: returnRoute });
                                } else if (returnRoute === 'MatchmakingLeads') {
                                    navigation.dispatch(StackActions.replace('MatchmakingLeads', { initialTab: isSocialMediaLead ? 1 : 0 }));
                                } else {
                                    navigation.dispatch(StackActions.replace(returnRoute));
                                }
                            } else {
                                navigation.navigate('MainTabs');
                            }
                        }
                    }
                ]);
            } else {
                const errorMsg = response.error ||
                    response.message ||
                    response.data?.message ||
                    response.data?.error ||
                    'Failed to submit feedback.';
                console.error('[Feedback Submit] Error:', errorMsg);
                Alert.alert('Error', errorMsg);
            }
        } catch (error: any) {
            console.error('Error submitting feedback:', error);
            const errorMessage = error?.message || error?.toString() || 'Failed to submit feedback. Please try again.';
            Alert.alert('Error', errorMessage);
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderRadioItem = (label: string, isSelected: boolean, onPress: () => void, color: string) => (
        <TouchableOpacity key={label} style={s.radioCard} onPress={onPress}>
            <View style={[s.radioCircle, isSelected && { borderColor: color }]}>
                {isSelected && <View style={[s.radioInner, { backgroundColor: color }]} />}
            </View>
            <Text style={[s.radioLabel, isSelected && { color, fontWeight: '700' }]}>{label}</Text>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={s.container} edges={['top']}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

            <View style={s.header}>
                <View style={s.headerInner}>
                    <View style={s.headerIconBox}>
                        <Ionicons name="call" size={24} color={Colors.primary} />
                    </View>
                    <View style={{ marginLeft: 12, flex: 1 }}>
                        <Text style={s.headerTitle}>Call Feedback</Text>
                        <Text style={s.headerSubtitle}>Select status and provide details</Text>
                    </View>
                    <TouchableOpacity
                        style={s.headerCloseBtn}
                        onPress={() => {
                            Alert.alert(
                                'Exit Feedback',
                                'Are you sure you want to exit? You must submit feedback to maintain accurate records.',
                                [
                                    { text: 'Cancel', style: 'cancel' },
                                    {
                                        text: 'Exit',
                                        style: 'destructive',
                                        onPress: async () => {
                                            await clearPendingFeedback();
                                            if (returnRoute) {
                                                const tabScreens = [
                                                    'Home', 'CallHistoryTab', 'Analytics', 'Queue', 'ProfileTab',
                                                    'pending_call', 'Performance', 'Trends', 'Profile'
                                                ];

                                                if (tabScreens.includes(returnRoute)) {
                                                    navigation.navigate('MainTabs', { screen: returnRoute });
                                                } else if (returnRoute === 'MatchmakingLeads') {
                                                    navigation.navigate('MatchmakingLeads', { initialTab: isSocialMediaLead ? 1 : 0 });
                                                } else {
                                                    navigation.navigate(returnRoute);
                                                }
                                            } else {
                                                navigation.navigate('MainTabs');
                                            }
                                        }
                                    }
                                ]
                            );
                        }}
                    >
                        <Ionicons name="close" size={24} color="#64748B" />
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scrollContent}>

                <Text style={s.sectionHeader}>Call Status</Text>

                {STATUS_OPTIONS.map(opt => (
                    <View key={opt.id}>
                        <TouchableOpacity
                            style={[
                                s.mainStatusCard,
                                { backgroundColor: opt.bgColor, borderColor: opt.borderColor },
                                mainStatus === opt.id && { borderWidth: 2 }
                            ]}
                            onPress={() => {
                                setMainStatus(opt.id);
                                setSubStatus(null);
                            }}
                        >
                            <View style={[s.mainRadioCircle, { borderColor: opt.color }]}>
                                {mainStatus === opt.id && <Ionicons name="checkmark-circle" size={20} color={opt.color} />}
                            </View>
                            <Text style={[s.mainStatusLabel, { color: opt.color }]}>{opt.label}</Text>
                        </TouchableOpacity>

                        {/* Sub Options */}
                        {mainStatus === opt.id && opt.id === 'connected' && (
                            <View style={s.subList}>
                                <Text style={[s.subHeading, { color: opt.color }]}>Connected Feedback</Text>
                                {CONNECTED_SUB_OPTIONS.map(sub =>
                                    renderRadioItem(sub, subStatus === sub, () => {
                                        setSubStatus(sub);
                                        if (sub === 'Interested in Greenline — following up with questions.') {
                                            setShowGreenlineModal(true);
                                        }
                                    }, opt.color)
                                )}
                            </View>
                        )}

                        {mainStatus === opt.id && opt.id === 'not_connected' && (
                            <View style={s.subList}>
                                <Text style={[s.subHeading, { color: opt.color }]}>Not Connected Reason</Text>
                                {NOT_CONNECTED_SUB_OPTIONS.map(sub =>
                                    renderRadioItem(sub, subStatus === sub, () => setSubStatus(sub), opt.color)
                                )}
                            </View>
                        )}

                        {mainStatus === opt.id && opt.id === 'callback' && (
                            <View style={s.subList}>
                                <Text style={[s.subHeading, { color: opt.color }]}>Callback Reason</Text>
                                {callback.map(sub =>
                                    renderRadioItem(sub, subStatus === sub, () => setSubStatus(sub), opt.color)
                                )}
                            </View>
                        )}
                    </View>
                ))}

                {/* Greenline Score Badge if available */}
                {greenlineResult && (
                    <View style={[s.resultBadge, { backgroundColor: greenlineResult.decision === 'GREEN' ? '#DCFCE7' : greenlineResult.decision === 'AMBER' ? '#FEF3C7' : '#FEE2E2' }]}>
                        <Ionicons
                            name={greenlineResult.decision === 'GREEN' ? 'checkmark-circle' : greenlineResult.decision === 'AMBER' ? 'alert-circle' : 'close-circle'}
                            size={20}
                            color={greenlineResult.decision === 'GREEN' ? '#16A34A' : greenlineResult.decision === 'AMBER' ? '#D97706' : '#DC2626'}
                        />
                        <Text style={[s.resultText, { color: greenlineResult.decision === 'GREEN' ? '#16A34A' : greenlineResult.decision === 'AMBER' ? '#D97706' : '#DC2626' }]}>
                            Greenline Screening: {greenlineResult.score} pts ({greenlineResult.decision})
                        </Text>
                        <TouchableOpacity onPress={() => setShowGreenlineModal(true)}>
                            <Text style={s.editRetake}>Retake</Text>
                        </TouchableOpacity>
                    </View>
                )}

                {/* Call Recording Section - Only for Manual Calls */}
                {/* Call Recording Section - Only for manual calls and NOT for not_connected */}
                {isManualCall && mainStatus !== 'not_connected' && (
                    <View style={s.uploadSection}>
                        <View style={s.uploadHorizontal}>
                            <Ionicons name="mic-outline" size={18} color={Colors.primary} />
                            <Text style={s.uploadTitle}>Call Recording</Text>
                            <View style={s.optionalBadge}><Text style={s.optionalText}>Optional</Text></View>
                        </View>

                        {recording ? (
                            <View style={s.recordingInfo}>
                                <Ionicons name="musical-notes" size={20} color={Colors.primary} />
                                <View style={{ flex: 1, marginLeft: 12 }}>
                                    <Text style={s.recordingName}>{recording.name}</Text>
                                    <Text style={s.recordingSize}>{recording.size}</Text>
                                </View>
                                <TouchableOpacity onPress={() => setRecording(null)}>
                                    <Ionicons name="close-circle" size={24} color="#EF4444" />
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <TouchableOpacity style={s.uploadBtn} onPress={handleUploadRecording}>
                                <View style={s.uploadIconCircle}>
                                    <Ionicons name="cloud-upload" size={24} color="#FFFFFF" />
                                </View>
                                <Text style={s.uploadBtnText}>Upload Call Recording</Text>
                                <Text style={s.uploadSubText}>Select from Device Storage</Text>
                                <Text style={s.uploadLimitText}>Tap to select audio file (Max 50MB)</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                )}

                {/* Remarks Section */}
                <View style={s.remarksSection}>
                    <Text style={s.sectionHeader}>Remarks</Text>
                    <TextInput
                        style={s.remarksInput}
                        placeholder="Add some details about the call..."
                        placeholderTextColor="#94A3B8"
                        multiline
                        numberOfLines={3}
                        textAlignVertical="top"
                        value={remarks}
                        onChangeText={setRemarks}
                    />
                </View>

                <View style={{ height: 40 }} />
            </ScrollView>

            {/* Footer Action */}
            <View style={s.footer}>
                <TouchableOpacity
                    style={[s.submitBtn, isSubmitting && { opacity: 0.8 }]}
                    onPress={handleSubmit}
                    disabled={isSubmitting}
                >
                    {isSubmitting ? (
                        <ActivityIndicator color="#FFFFFF" size="small" />
                    ) : (
                        <>
                            <Text style={s.submitBtnText}>Submit Feedback</Text>
                            <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
                        </>
                    )}
                </TouchableOpacity>
            </View>

            {/* Greenline Screening Modal */}
            <Modal
                visible={showGreenlineModal}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowGreenlineModal(false)}
            >
                <View style={s.modalOverlay}>
                    <View style={s.sheetContainer}>
                        <View style={s.sheetHeader}>
                            <View>
                                <Text style={s.sheetTitle}>Greenline Screening</Text>
                                <Text style={s.sheetSubtitle}>प्रश्नावली (Screening Questionnaire)</Text>
                            </View>
                            <View style={s.scoreBoxHeader}>
                                <Text style={s.scoreLabelHeader}>Live Score</Text>
                                <Text style={[s.scoreValueHeader, { color: calculateResult(greenlineAnswers).decision === 'GREEN' ? '#16A34A' : calculateResult(greenlineAnswers).decision === 'AMBER' ? '#D97706' : '#DC2626' }]}>
                                    {calculateResult(greenlineAnswers).score}
                                </Text>
                            </View>
                            <TouchableOpacity onPress={() => setShowGreenlineModal(false)} style={s.closeBtn}>
                                <Ionicons name="close" size={24} color="#64748B" />
                            </TouchableOpacity>
                        </View>

                        <ScrollView style={s.sheetScroll} showsVerticalScrollIndicator={false}>
                            {GREENLINE_MODULES.map((module) => (
                                <View key={module.id} style={s.moduleSection}>
                                    <View style={s.moduleHeader}>
                                        <Text style={s.moduleTitle}>{module.title}</Text>
                                    </View>

                                    {module.questions.map((q) => (
                                        <View key={q.id} style={s.questionItem}>
                                            <Text style={s.questionText}>{q.text}</Text>

                                            {/* Extra Info for specific questions */}
                                            {q.id === 1 && (
                                                <View style={s.extraContainer}>
                                                    <Text style={s.extraLabel}>Driver Name from Profile:</Text>
                                                    <View style={[s.extraDataBadge, { backgroundColor: '#EFF6FF', borderColor: '#DBEAFE' }]}>
                                                        <Ionicons name="person" size={14} color="#3B82F6" />
                                                        <Text style={[s.extraDataText, { color: '#1E40AF' }]}>
                                                            <Text style={{ fontWeight: '800' }}>{leadData?.name || 'Not Available'}</Text>
                                                        </Text>
                                                    </View>
                                                    {leadData?.License_Number && (
                                                        <View style={[s.extraDataBadge, { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0', marginTop: 8 }]}>
                                                            <Ionicons name="card" size={14} color="#16A34A" />
                                                            <Text style={[s.extraDataText, { color: '#166534' }]}>
                                                                DL Number: <Text style={{ fontWeight: '800' }}>{leadData.License_Number}</Text>
                                                            </Text>
                                                        </View>
                                                    )}
                                                    {leadData?.Driving_License && (
                                                        <View style={{ marginTop: 12 }}>
                                                            <Text style={s.extraLabel}>Driving License Image:</Text>
                                                            <Image
                                                                source={{ uri: `${API_CONFIG.IMAGE_BASE_URL}${leadData.Driving_License}` }}
                                                                style={s.extraImage}
                                                                resizeMode="contain"
                                                            />
                                                        </View>
                                                    )}
                                                </View>
                                            )}
                                            {q.id === 2 && (
                                                <View style={s.extraContainer}>
                                                    <View style={[s.extraDataBadge, { backgroundColor: '#EFF6FF', borderColor: '#DBEAFE' }]}>
                                                        <Ionicons name="time" size={14} color="#3B82F6" />
                                                        <Text style={[s.extraDataText, { color: '#1E40AF' }]}>
                                                            Profile Experience: <Text style={{ fontWeight: '800' }}>{leadData?.Driving_Experience ? `${leadData.Driving_Experience} Years` : 'N/A'}</Text>
                                                        </Text>
                                                    </View>
                                                    {leadData?.Driving_Experience && (
                                                        <Text style={[s.extraLabel, { color: leadData.Driving_Experience >= 3 ? '#16A34A' : '#DC2626', fontWeight: '700', marginTop: 8 }]}>
                                                            {leadData.Driving_Experience >= 3 ? '✓ Meets minimum 3 years requirement' : '✗ Does not meet minimum 3 years requirement'}
                                                        </Text>
                                                    )}
                                                </View>
                                            )}
                                            {q.id === 3 && (
                                                <View style={s.extraContainer}>
                                                    <View style={[s.extraDataBadge, { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' }]}>
                                                        <FontAwesome6 name="trailer" size={12} color="#10B981" iconStyle="solid" />
                                                        <Text style={[s.extraDataText, { color: '#166534' }]}>
                                                            Vehicle Types: <Text style={{ fontWeight: '800' }}>{leadData?.vehicle_type_names?.join(', ') || 'Not specified'}</Text>
                                                        </Text>
                                                    </View>
                                                </View>
                                            )}
                                            {q.id === 4 && leadData?.previous_employer && (
                                                <View style={s.extraContainer}>
                                                    <View style={[s.extraDataBadge, { backgroundColor: '#FEF3C7', borderColor: '#FDE68A' }]}>
                                                        <Ionicons name="briefcase" size={14} color="#D97706" />
                                                        <Text style={[s.extraDataText, { color: '#92400E' }]}>
                                                            Previous Employer: <Text style={{ fontWeight: '800' }}>{leadData.previous_employer}</Text>
                                                        </Text>
                                                    </View>
                                                </View>
                                            )}
                                            {q.id === 7 && (
                                                <View style={s.extraContainer}>
                                                    <Text style={s.extraLabel}>Document Verification Required:</Text>
                                                    {leadData?.Driving_License && (
                                                        <View style={{ marginTop: 8 }}>
                                                            <Text style={[s.extraLabel, { fontSize: 12, marginBottom: 8 }]}>Driving License Image:</Text>
                                                            <Image
                                                                source={{ uri: `${API_CONFIG.IMAGE_BASE_URL}${leadData.Driving_License}` }}
                                                                style={s.extraImage}
                                                                resizeMode="contain"
                                                            />
                                                        </View>
                                                    )}
                                                    {leadData?.License_Number && (
                                                        <View style={[s.extraDataBadge, { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0', marginTop: 8 }]}>
                                                            <Ionicons name="card" size={14} color="#16A34A" />
                                                            <Text style={[s.extraDataText, { color: '#166534' }]}>
                                                                DL: <Text style={{ fontWeight: '800' }}>{leadData.License_Number}</Text>
                                                            </Text>
                                                        </View>
                                                    )}
                                                    {leadData?.Father_Name && (
                                                        <View style={[s.extraDataBadge, { backgroundColor: '#EFF6FF', borderColor: '#DBEAFE', marginTop: 8 }]}>
                                                            <Ionicons name="person" size={14} color="#3B82F6" />
                                                            <Text style={[s.extraDataText, { color: '#1E40AF' }]}>
                                                                Father's Name: <Text style={{ fontWeight: '800' }}>{leadData.Father_Name}</Text>
                                                            </Text>
                                                        </View>
                                                    )}
                                                    {leadData?.DOB && (
                                                        <View style={[s.extraDataBadge, { backgroundColor: '#F5F3FF', borderColor: '#DDD6FE', marginTop: 8 }]}>
                                                            <Ionicons name="calendar" size={14} color="#7C3AED" />
                                                            <Text style={[s.extraDataText, { color: '#5B21B6' }]}>
                                                                DOB: <Text style={{ fontWeight: '800' }}>{leadData.DOB}</Text>
                                                            </Text>
                                                        </View>
                                                    )}
                                                    <Text style={[s.extraLabel, { color: '#b9aa38ff', fontWeight: '800', marginTop: 8 }]}>
                                                        ⚠ Verify all documents match exactly
                                                    </Text>
                                                </View>
                                            )}
                                            {q.id === 14 && (
                                                <View style={s.extraContainer}>
                                                    <View style={[s.extraDataBadge, { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' }]}>
                                                        <Ionicons name="location" size={14} color="#16A34A" />
                                                        <Text style={[s.extraDataText, { color: '#166534' }]}>
                                                            Current Location: <Text style={{ fontWeight: '800' }}>{leadData?.city && leadData?.state_name ? `${leadData.city}, ${leadData.state_name}` : 'Not specified'}</Text>
                                                        </Text>
                                                    </View>
                                                    {leadData?.job_placement && (
                                                        <View style={[s.extraDataBadge, { backgroundColor: '#EFF6FF', borderColor: '#DBEAFE', marginTop: 8 }]}>
                                                            <Ionicons name="business" size={14} color="#3B82F6" />
                                                            <Text style={[s.extraDataText, { color: '#1E40AF' }]}>
                                                                Job Placement: <Text style={{ fontWeight: '800' }}>{leadData.job_placement}</Text>
                                                            </Text>
                                                        </View>
                                                    )}
                                                </View>
                                            )}
                                            {q.id === 19 && (
                                                <View style={s.extraContainer}>
                                                    {leadData?.DOB && (
                                                        <View style={[s.extraDataBadge, { backgroundColor: '#FEF3C7', borderColor: '#FDE68A' }]}>
                                                            <Ionicons name="fitness" size={14} color="#D97706" />
                                                            <Text style={[s.extraDataText, { color: '#92400E' }]}>
                                                                Age: <Text style={{ fontWeight: '800' }}>{new Date().getFullYear() - new Date(leadData.DOB).getFullYear()} years</Text>
                                                            </Text>
                                                        </View>
                                                    )}
                                                </View>
                                            )}
                                            {q.id === 21 && (
                                                <View style={s.extraContainer}>
                                                    {/* <View style={[s.extraDataBadge, { backgroundColor: '#F5F3FF', borderColor: '#DDD6FE' }]}>
                                                        <Ionicons name="phone-portrait" size={14} color="#7C3AED" />
                                                        <Text style={[s.extraDataText, { color: '#5B21B6' }]}>
                                                            Phone: <Text style={{ fontWeight: '800' }}>{leadData?.mobile || 'Not Available'}</Text>
                                                        </Text>
                                                    </View> */}
                                                    <View style={[s.extraDataBadge, { backgroundColor: '#DCFCE7', borderColor: '#BBF7D0', marginTop: 8 }]}>
                                                        <Ionicons name="checkmark-circle" size={14} color="#16A34A" />
                                                        <Text style={[s.extraDataText, { color: '#166534' }]}>
                                                            <Text style={{ fontWeight: '800' }}>✓ Registered on TM App</Text>
                                                        </Text>
                                                    </View>
                                                </View>
                                            )}
                                            {q.id === 27 && leadData?.Current_Monthly_Income && (
                                                <View style={s.extraContainer}>
                                                    <View style={[s.extraDataBadge, { backgroundColor: '#FEF3C7', borderColor: '#FDE68A' }]}>
                                                        <Ionicons name="cash" size={14} color="#D97706" />
                                                        <Text style={[s.extraDataText, { color: '#92400E' }]}>
                                                            Current Income: <Text style={{ fontWeight: '800' }}>₹{leadData.Current_Monthly_Income}/month</Text>
                                                        </Text>
                                                    </View>
                                                    {leadData?.Expected_Monthly_Income && (
                                                        <View style={[s.extraDataBadge, { backgroundColor: '#EFF6FF', borderColor: '#DBEAFE', marginTop: 8 }]}>
                                                            <Ionicons name="trending-up" size={14} color="#3B82F6" />
                                                            <Text style={[s.extraDataText, { color: '#1E40AF' }]}>
                                                                Expected Income: <Text style={{ fontWeight: '800' }}>₹{leadData.Expected_Monthly_Income}/month</Text>
                                                            </Text>
                                                        </View>
                                                    )}
                                                </View>
                                            )}

                                            <View style={s.optionsRow}>
                                                <TouchableOpacity
                                                    style={[s.optionBtn, greenlineAnswers[q.id] === 'Yes' && s.optionBtnYes]}
                                                    onPress={() => setGreenlineAnswers({ ...greenlineAnswers, [q.id]: 'Yes' })}
                                                >
                                                    <Text style={[s.optionText, greenlineAnswers[q.id] === 'Yes' && s.optionTextActive]}>Yes</Text>
                                                </TouchableOpacity>
                                                <TouchableOpacity
                                                    style={[s.optionBtn, greenlineAnswers[q.id] === 'No' && s.optionBtnNo]}
                                                    onPress={() => setGreenlineAnswers({ ...greenlineAnswers, [q.id]: 'No' })}
                                                >
                                                    <Text style={[s.optionText, greenlineAnswers[q.id] === 'No' && s.optionTextActive]}>No</Text>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                    ))}
                                </View>
                            ))}
                            <View style={{ height: 40 }} />
                        </ScrollView>

                        <View style={s.sheetFooter}>
                            {GREENLINE_MODULES.every(module => module.questions.every(q => greenlineAnswers[q.id])) ? (
                                <View>
                                    <Text style={s.statusLabel}>Select Final Status:</Text>
                                    <View style={s.statusRow}>
                                        <TouchableOpacity
                                            style={[s.statusBtn, { backgroundColor: '#F8FAFC', borderColor: '#E2E8F0' }]}
                                            onPress={() => handleGreenlineSubmit('pending')}
                                        >
                                            <Text style={[s.statusBtnText, { color: '#64748B' }]}>Pending</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            style={[s.statusBtn, { backgroundColor: '#DCFCE7', borderColor: '#10B981' }]}
                                            onPress={() => handleGreenlineSubmit('accepted')}
                                        >
                                            <Text style={[s.statusBtnText, { color: '#16A34A' }]}>Accepted</Text>
                                        </TouchableOpacity>
                                    </View>
                                    <View style={[s.statusRow, { marginTop: 10 }]}>
                                        <TouchableOpacity
                                            style={[s.statusBtn, { backgroundColor: '#FEF3C7', borderColor: '#F59E0B' }]}
                                            onPress={() => handleGreenlineSubmit('shortlisted')}
                                        >
                                            <Text style={[s.statusBtnText, { color: '#D97706' }]}>Shortlisted</Text>
                                        </TouchableOpacity>
                                        <TouchableOpacity
                                            style={[s.statusBtn, { backgroundColor: '#FEE2E2', borderColor: '#EF4444' }]}
                                            onPress={() => handleGreenlineSubmit('rejected')}
                                        >
                                            <Text style={[s.statusBtnText, { color: '#DC2626' }]}>Rejected</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            ) : (
                                <TouchableOpacity
                                    style={[s.sheetSubmitBtn, { backgroundColor: '#E2E8F0' }]}
                                    onPress={() => Alert.alert('Incomplete', 'Please answer all questions first.')}
                                >
                                    <Text style={[s.sheetSubmitBtnText, { color: '#94A3B8' }]}>Complete All Questions</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Recordings List Modal */}
            <Modal
                visible={showRecordingsModal}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setShowRecordingsModal(false)}
            >
                <View style={s.modalOverlay}>
                    <View style={s.sheetContainer}>
                        <View style={s.sheetHeader}>
                            <View>
                                <Text style={s.sheetTitle}>Select Call Recording</Text>
                                <Text style={s.sheetSubtitle}>Pick a file from internal storage</Text>
                            </View>
                            <TouchableOpacity onPress={() => setShowRecordingsModal(false)} style={s.closeBtn}>
                                <Ionicons name="close" size={24} color="#64748B" />
                            </TouchableOpacity>
                        </View>

                        <View style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' }}>
                            <View style={s.searchContainer}>
                                <Ionicons name="search" size={18} color="#94A3B8" />
                                <TextInput
                                    style={s.searchInput}
                                    placeholder="Search by name or folder..."
                                    value={recordingSearchQuery}
                                    onChangeText={setRecordingSearchQuery}
                                    placeholderTextColor="#94A3B8"
                                />
                                {recordingSearchQuery.length > 0 && (
                                    <TouchableOpacity onPress={() => setRecordingSearchQuery('')}>
                                        <Ionicons name="close-circle" size={18} color="#94A3B8" />
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>

                        {isLoadingRecordings ? (
                            <View style={{ padding: 40, alignItems: 'center' }}>
                                <ActivityIndicator color={Colors.primary} size="large" />
                                <Text style={{ marginTop: 12, color: '#64748B' }}>Fetching recordings...</Text>
                            </View>
                        ) : (
                            <FlatList
                                data={filteredRecordings}
                                keyExtractor={(item) => item.id}
                                contentContainerStyle={{ padding: 20 }}
                                style={{ maxHeight: SCREEN_HEIGHT * 0.6 }}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        style={s.recordingItem}
                                        onPress={() => handleSelectRecording(item)}
                                    >
                                        <View style={s.recordingIconCircle}>
                                            <Ionicons name="mic" size={20} color={Colors.primary} />
                                        </View>
                                        <View style={{ flex: 1, marginLeft: 12 }}>
                                            <Text style={s.recordingTitle} numberOfLines={1}>{item.title}</Text>
                                            <Text style={s.recordingSubtitle}>
                                                {item.folder} • {new Date(item.dateAdded * 1000).toLocaleDateString()} • {Math.round(item.duration / 1000)}s
                                            </Text>
                                        </View>
                                        <Ionicons name="chevron-forward" size={18} color="#94A3B8" />
                                    </TouchableOpacity>
                                )}
                                ListEmptyComponent={
                                    <View style={{ padding: 40, alignItems: 'center' }}>
                                        <Ionicons name="documents-outline" size={48} color="#94A3B8" />
                                        <Text style={{ marginTop: 12, color: '#64748B', textAlign: 'center' }}>
                                            No audio files found on your device.
                                        </Text>
                                    </View>
                                }
                            />
                        )}
                    </View>
                </View>
            </Modal>
        </SafeAreaView>
    );
};

const s = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF'
    },
    header: {
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
        backgroundColor: '#F8FAFC'
    },
    headerInner: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    headerIconBox: {
        width: 50,
        height: 50,
        borderRadius: 14,
        backgroundColor: '#DBEAFE',
        justifyContent: 'center',
        alignItems: 'center'
    },
    headerCloseBtn: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        marginLeft: 10
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: '#1E293B'
    },
    headerSubtitle: {
        fontSize: 13,
        color: '#64748B',
        marginTop: 2
    },
    scrollContent: {
        padding: 20
    },
    sectionHeader: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1E293B',
        marginBottom: 16
    },
    mainStatusCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 18,
        borderRadius: 18,
        borderWidth: 1,
        marginBottom: 12,
        backgroundColor: '#FFFFFF'
    },
    mainRadioCircle: {
        width: 24,
        height: 24,
        borderRadius: 12,
        borderWidth: 2,
        marginRight: 14,
        justifyContent: 'center',
        alignItems: 'center'
    },
    mainStatusLabel: {
        fontSize: 16,
        fontWeight: '700'
    },
    subList: {
        marginLeft: 16,
        marginBottom: 20
    },
    subHeading: {
        fontSize: 14,
        fontWeight: '700',
        marginBottom: 12,
        marginTop: 4
    },
    radioCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 14,
        padding: 14,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#F1F5F9'
    },
    radioCircle: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: '#CBD5E1',
        marginRight: 12,
        justifyContent: 'center',
        alignItems: 'center'
    },
    radioInner: {
        width: 10,
        height: 10,
        borderRadius: 5
    },
    radioLabel: {
        fontSize: 14,
        fontWeight: '500',
        color: '#475569',
        flex: 1
    },
    uploadSection: {
        marginTop: 20,
        marginBottom: 24
    },
    uploadHorizontal: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 14
    },
    uploadTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1E293B'
    },
    optionalBadge: {
        backgroundColor: '#F1F5F9',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6
    },
    optionalText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#94A3B8'
    },
    uploadBtn: {
        backgroundColor: '#F8FAFC',
        borderRadius: 20,
        padding: 24,
        alignItems: 'center',
        borderWidth: 1.2,
        borderColor: '#DBEAFE',
        borderStyle: 'solid'
    },
    uploadBtnDisabled: {
        backgroundColor: '#F1F5F9',
        borderColor: '#E2E8F0',
        opacity: 0.6
    },
    uploadIconCircle: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12
    },
    uploadIconDisabled: {
        backgroundColor: '#CBD5E1'
    },
    uploadBtnText: {
        fontSize: 14,
        fontWeight: '700',
        color: Colors.primary
    },
    uploadBtnTextDisabled: {
        color: '#94A3B8'
    },
    uploadSubText: {
        fontSize: 11,
        color: '#64748B',
        marginTop: 4
    },
    uploadSubTextDisabled: {
        color: '#94A3B8'
    },
    uploadLimitText: {
        fontSize: 10,
        color: '#94A3B8',
        marginTop: 12,
        fontStyle: 'italic'
    },
    recordingInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        borderRadius: 18,
        padding: 14,
        borderWidth: 1,
        borderColor: '#E2E8F0'
    },
    recordingName: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1E293B'
    },
    recordingSize: {
        fontSize: 12,
        color: '#64748B',
        marginTop: 2
    },
    remarksSection: {
        marginBottom: 20
    },
    remarksInput: {
        backgroundColor: '#F8FAFC',
        borderRadius: 18,
        padding: 16,
        fontSize: 14,
        color: '#1E293B',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        minHeight: 100,
        marginTop: 12
    },
    footer: {
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
        backgroundColor: '#FFFFFF'
    },
    submitBtn: {
        backgroundColor: Colors.primary,
        borderRadius: 18,
        height: 56,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8
    },
    submitBtnText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '800'
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end'
    },
    sheetContainer: {
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        maxHeight: SCREEN_HEIGHT * 0.9,
    },
    sheetHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9'
    },
    sheetTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1E293B'
    },
    sheetSubtitle: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '600'
    },
    closeBtn: {
        padding: 8,
        backgroundColor: '#F8FAFC',
        borderRadius: 20
    },
    sheetScroll: {
        padding: 20
    },
    moduleSection: {
        marginBottom: 24
    },
    moduleHeader: {
        backgroundColor: '#F1F5F9',
        padding: 10,
        borderRadius: 10,
        marginBottom: 16
    },
    moduleTitle: {
        fontSize: 14,
        fontWeight: '800',
        color: '#334155'
    },
    questionItem: {
        marginBottom: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
        paddingBottom: 16
    },
    questionText: {
        fontSize: 14,
        color: '#1E293B',
        lineHeight: 20,
        marginBottom: 12,
        fontWeight: '600'
    },
    optionsRow: {
        flexDirection: 'row',
        gap: 12
    },
    optionBtn: {
        flex: 1,
        height: 40,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFFFFF'
    },
    optionBtnYes: {
        backgroundColor: '#DCFCE7',
        borderColor: '#10B981'
    },
    optionBtnNo: {
        backgroundColor: '#FEE2E2',
        borderColor: '#EF4444'
    },
    optionText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#64748B'
    },
    optionTextActive: {
        color: '#0F172A'
    },
    sheetFooter: {
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9'
    },
    sheetSubmitBtn: {
        backgroundColor: Colors.primary,
        height: 54,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4
    },
    sheetSubmitBtnText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '800'
    },
    resultBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 14,
        marginTop: 10,
        marginBottom: 20,
        gap: 10
    },
    resultText: {
        flex: 1,
        fontSize: 14,
        fontWeight: '700'
    },
    editRetake: {
        fontSize: 12,
        fontWeight: '800',
        color: Colors.primary,
        textDecorationLine: 'underline'
    },
    extraContainer: {
        marginBottom: 16,
        backgroundColor: '#F8FAFC',
        borderRadius: 12,
        padding: 8,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    extraLabel: {
        fontSize: 10,
        fontWeight: '800',
        color: '#64748B',
        marginBottom: 6,
        textTransform: 'uppercase',
        letterSpacing: 0.5
    },
    extraImage: {
        width: '100%',
        height: 160,
        borderRadius: 8,
        backgroundColor: '#F1F5F9'
    },
    extraDataBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#EFF6FF',
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 10,
        marginBottom: 16,
        gap: 8,
        alignSelf: 'flex-start',
        borderWidth: 1,
        borderColor: '#DBEAFE'
    },
    extraDataText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#1E40AF'
    },
    scoreBoxHeader: {
        backgroundColor: '#F8FAFC',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 12,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    scoreLabelHeader: {
        fontSize: 10,
        fontWeight: '800',
        color: '#64748B',
        textTransform: 'uppercase',
    },
    scoreValueHeader: {
        fontSize: 18,
        fontWeight: '900',
    },
    statusLabel: {
        fontSize: 12,
        fontWeight: '800',
        color: '#64748B',
        marginBottom: 12,
        textTransform: 'uppercase',
        textAlign: 'center'
    },
    statusRow: {
        flexDirection: 'row',
        gap: 10
    },
    statusBtn: {
        flex: 1,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1.5
    },
    statusBtnText: {
        fontSize: 14,
        fontWeight: '800'
    },
    recordingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9'
    },
    recordingIconCircle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#EFF6FF',
        justifyContent: 'center',
        alignItems: 'center'
    },
    recordingTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1E293B'
    },
    recordingSubtitle: {
        fontSize: 12,
        color: '#64748B',
        marginTop: 2
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F1F5F9',
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 44,
    },
    searchInput: {
        flex: 1,
        marginLeft: 8,
        fontSize: 14,
        color: '#1E293B',
        padding: 0,
    },
});

export default CallFeedbackScreen;
