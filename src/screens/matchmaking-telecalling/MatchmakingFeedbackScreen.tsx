import React, { useState, useCallback, useMemo } from 'react';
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
    NativeModules,
    PermissionsAndroid,
    FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
    useFocusEffect,
    useIsFocused,
    useRoute,
    StackActions
} from '@react-navigation/native';
import Ionicons from '@react-native-vector-icons/ionicons';
import FontAwesome6 from '@react-native-vector-icons/fontawesome6';
import { Colors } from '../../theme/colors';
import { useResponsiveScale } from '../../hooks/responsive';
import JobBriefFeedbackModal, { JobBriefFeedbackData } from './components/JobBriefFeedbackModal';
import { matchmakingTelecallingApi } from '../../services/api';
import { clearPendingFeedback } from '../../utils/feedbackHelper';
import { useAppSelector, useAppDispatch } from '../../store';
import { setTransporterFeedback } from '../../store/slices/feedbackSlice';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface MatchmakingFeedbackScreenProps {
    navigation: any;
    route: any;
}

const STATUS_OPTIONS = [
    { id: 'connected', label: 'Connected', color: '#10B981', bgColor: '#F0FDF4', borderColor: '#BBF7D0' },
    { id: 'not_connected', label: 'Not Connected', color: '#F59E0B', bgColor: '#FFFBEB', borderColor: '#FEF3C7' },
    { id: 'callback', label: 'Call Back Later', color: '#3B82F6', bgColor: '#EFF6FF', borderColor: '#DBEAFE' },
];

const CONNECTED_SUB_OPTIONS = [
    'Transporter Confirmed Job Details',
    'Transporter Wants to Modify Job Details',
    'Transporter Wants to Hold the Job',
    'Transporter Wants to Cancel the Job',
    'Transporter Busy – Requested Call Back',
    'Transporter Not Interested Anymore',
    'Transporter Shared Additional Information (Notes)',
    'Transporter Will Confirm later',
    'Not a genuine Transporter',
    'Matchmaking Done',
    'Driver Will Confirm Later',
    'others',
];

const NOT_CONNECTED_SUB_OPTIONS = [
    'Ringing - No Answer',
    'Switched Off',
    'Not Reachable',
    'Call Disconnected',
    'Number Busy',
];

const CALLBACK_OPTIONS = [
    'Busy Right Now - Call Later',
    'Call Tomorrow Morning',
    'Call In Evening',
    'Call After 2 Days',
    'Asked to call at specific time',
    'others'
];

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

const MatchmakingFeedbackScreen = ({ navigation, route }: MatchmakingFeedbackScreenProps) => {
    const { scale } = useResponsiveScale();
    const { user } = useAppSelector(state => state.auth);
    const { driverFeedback } = useAppSelector(state => state.feedback);
    const dispatch = useAppDispatch();
    const { leadData, callType, callLogId, callHistoryId, jobBriefId, isJobBriefCall, nextScreen, isIvrCall } = route.params || {};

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
    const [greenlineResult, setGreenlineResult] = useState<{ score: number, decision: 'GREEN' | 'AMBER' | 'RED' } | null>(null);

    // Job Brief Feedback Modal State
    const [showJobBriefModal, setShowJobBriefModal] = useState(false);
    const [jobBriefData, setJobBriefData] = useState<JobBriefFeedbackData | null>(null);

    // Disable hardware back button with focus-aware hook
    useFocusEffect(
        useCallback(() => {
            const onBackPress = () => {
                Alert.alert('Feedback Required', 'Please submit matchmaking feedback before continuing.');
                return true;
            };

            const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);

            return () => subscription.remove();
        }, [])
    );

    // Filter recordings when search query changes
    React.useEffect(() => {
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

    const handleGreenlineSubmit = () => {
        // Check if all questions are answered
        const allAnswered = GREENLINE_MODULES.every(module =>
            module.questions.every(q => greenlineAnswers[q.id])
        );

        if (!allAnswered) {
            Alert.alert('Incomplete', 'Please answer all screening questions before submitting.');
            return;
        }

        const result = calculateResult(greenlineAnswers);
        setGreenlineResult(result);

        const decisionText = {
            'GREEN': 'Recommended (Pass)',
            'AMBER': 'Needs Review (Hold)',
            'RED': 'Rejected (Fail)'
        };

        Alert.alert(
            'Screening Complete',
            `Score: ${result.score}\nResult: ${decisionText[result.decision]}`,
            [{ text: 'OK', onPress: () => setShowGreenlineModal(false) }]
        );
    };

    const handleSubmit = async () => {
        if (!mainStatus) {
            Alert.alert('Selection Required', 'Please select a call status.');
            return;
        }

        if (!subStatus) {
            Alert.alert('Detail Required', `Please select a detail for ${mainStatus.replace('_', ' ')} status.`);
            return;
        }

        if (subStatus === 'Interested in Greenline — following up with questions.' && !greenlineResult) {
            Alert.alert('Screening Required', 'Please complete the Greenline screening questionnaire.');
            setShowGreenlineModal(true);
            return;
        }

        if (callType === 'manual' && !isIvrCall && (mainStatus === 'connected' || mainStatus === 'callback') && !recording) {
            Alert.alert('Recording Required', 'Please attach a call recording before submitting feedback for a manual call.');
            return;
        }

        try {
            setIsSubmitting(true);

            // Map call status to API expected values
            const statusMap: Record<string, string> = {
                'connected': 'connected',
                'not_connected': 'not_connected',
                'callback': 'callback_later'
            };

            // Determine the ID to use (callLogId for IVR calls)
            const finalId = callLogId || callHistoryId || jobBriefId;

            if (finalId) {
                // Use Unified Call Update API for matchmaking feedback
                const updateParams: any = {
                    id: Number(finalId),
                    call_status: statusMap[mainStatus] || mainStatus,
                    call_feedback: subStatus || '',
                    call_feedbacks: subStatus || '',
                    call_remarks: remarks || '',
                    call_recording: recording ? {
                        uri: recording.uri,
                        name: recording.name,
                        type: recording.type,
                    } : null,
                    call_type: callType,
                };

                console.log('--- Unified Matchmaking Update Payload ---');
                console.log(JSON.stringify(updateParams, null, 2));

                const response = isJobBriefCall
                    ? await matchmakingTelecallingApi.jobBrief.updateManualCall(updateParams)
                    : await matchmakingTelecallingApi.jobMatching.updateManualCall(updateParams);

                console.log('--- Unified Matchmaking Update Response ---');
                console.log(JSON.stringify(response.data, null, 2));

                if (response.data?.success === false) {
                    throw new Error(response.data.message || 'Failed to update call feedback');
                }
            } else {
                // Legacy or missing ID - simulate or throw error
                throw new Error('Call ID not found. Cannot submit feedback.');
            }

            console.log('Feedback Submitted:', {
                leadId: leadData?.id,
                mainStatus,
                subStatus,
                remarks,
                callType,
                type: 'matchmaking',
                jobBriefId,
                jobBriefData
            });

            // Store transporter feedback in Redux
            dispatch(setTransporterFeedback({
                callHistoryId: finalId,
                callStatus: statusMap[mainStatus] || mainStatus,
                callFeedback: subStatus,
                callRemarks: remarks,
                leadData
            }));

            // Check if we need to navigate to next screen (ApplicantFeedback)
            if (nextScreen === 'ApplicantFeedback' && driverFeedback) {
                // Map status back from API format to UI format
                const statusReverseMap: Record<string, string> = {
                    'connected': 'connected',
                    'not_connected': 'not_connected',
                    'callback_later': 'callback'
                };

                const uiStatus = statusReverseMap[driverFeedback.callStatus || ''] || driverFeedback.callStatus;

                console.log('Navigating to ApplicantFeedback with driver feedback:', {
                    callStatus: driverFeedback.callStatus,
                    uiStatus,
                    callFeedback: driverFeedback.callFeedback,
                    callRemarks: driverFeedback.callRemarks,
                    matchStatus: driverFeedback.matchStatus
                });

                // Navigate to ApplicantFeedback with driver feedback data from Redux
                // Pre-fill the form with driver's feedback that was saved earlier
                navigation.navigate('ApplicantFeedback', {
                    leadData: driverFeedback.leadData,
                    callType: callType || 'ivr',  // Use the actual callType from the original driver call
                    isJobMatching: true,
                    isIvrCall: callType === 'ivr' || callType === 'ivr_con_call',
                    // Pre-fill feedback data from Redux
                    prefilledStatus: uiStatus,
                    prefilledFeedback: driverFeedback.callFeedback,
                    prefilledRemarks: driverFeedback.callRemarks,
                    prefilledMatchStatus: driverFeedback.matchStatus,
                    // Restore IDs from Redux
                    callLogId: driverFeedback.callLogId || driverFeedback.callHistoryId,
                    callHistoryId: driverFeedback.callHistoryId,
                    matchId: driverFeedback.matchId,
                });
            } else {
                await clearPendingFeedback();
                Alert.alert('Success', 'Matchmaking feedback submitted successfully.', [
                    {
                        text: 'OK',
                        onPress: () => {
                            if (route.params?.returnRoute) {
                                navigation.dispatch(StackActions.replace(route.params.returnRoute));
                            } else {
                                navigation.goBack();
                            }
                        }
                    }
                ]);
            }
        } catch (error: any) {
            Alert.alert('Error', error.message || 'Failed to submit feedback. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const renderRadioItem = (label: string, isSelected: boolean, onPress: () => void, color: string) => (
        <TouchableOpacity key={label} style={s.radioCard} onPress={() => {
            onPress();
            // Auto-open Job Brief modal when transporter confirms job details
            if (label === 'Transporter Confirmed Job Details') {
                setTimeout(() => setShowJobBriefModal(true), 200);
            }
        }}>
            <View style={[s.radioCircle, isSelected && { borderColor: color }]}>
                {isSelected && <View style={[s.radioInner, { backgroundColor: color }]} />}
            </View>
            <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <Text style={[s.radioLabel, isSelected && { color, fontWeight: '700' }]}>{label}</Text>

                {/* Show brief icon/button for ALL connected sub-options so user can fill it if they want */}
                {CONNECTED_SUB_OPTIONS.includes(label) && (
                    <TouchableOpacity
                        onPress={() => {
                            onPress();
                            setShowJobBriefModal(true);
                        }}
                        style={{ backgroundColor: isSelected && label === 'Transporter Confirmed Job Details' ? '#3B82F6' : '#EFF6FF', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6, flexDirection: 'row', alignItems: 'center', gap: 4 }}
                    >
                        {/* <Ionicons name="document-text" size={12} color={isSelected && label === 'Transporter Confirmed Job Details' ? '#FFFFFF' : '#3B82F6'} /> */}
                        {/* <Text style={{ fontSize: 10, fontWeight: '700', color: isSelected && label === 'Transporter Confirmed Job Details' ? '#FFFFFF' : '#3B82F6' }}>Brief</Text> */}
                    </TouchableOpacity>
                )}
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={s.container} edges={['top']}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

            <View style={s.header}>
                <View style={s.headerInner}>
                    <View style={s.headerIconBox}>
                        <FontAwesome6 name="handshake" size={24} color={Colors.primary} />
                    </View>
                    <View style={{ marginLeft: 12 }}>
                        <Text style={s.headerTitle}>Matchmaking Feedback</Text>
                        <Text style={s.headerSubtitle}>Applicant: {leadData?.name || 'Unknown'}</Text>
                    </View>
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
                                        if (sub === 'Transporter Wants to Cancel the Job') {
                                            Alert.alert(
                                                'Confirm Action',
                                                'Transporter wants to cancel the job. Do you want to close this job?',
                                                [
                                                    { text: 'No', style: 'cancel' },
                                                    {
                                                        text: 'Yes',
                                                        onPress: async () => {
                                                            setSubStatus(sub);
                                                            try {
                                                                // Get Job ID from leadData
                                                                const jobId = leadData?.job_id || leadData?.tm_job_id || leadData?.job_id_db;
                                                                if (jobId) {
                                                                    console.log('Toggling job closure for:', jobId);
                                                                    const response = await matchmakingTelecallingApi.jobs.toggleJobClosure(String(jobId));
                                                                    if (response.success) {
                                                                        Alert.alert('Success', 'Job has been marked as closed.');
                                                                    }
                                                                } else {
                                                                    console.warn('Job ID not found in leadData:', leadData);
                                                                }
                                                            } catch (error) {
                                                                console.error('Error toggling job closure:', error);
                                                            }
                                                        }
                                                    }
                                                ]
                                            );
                                        } else {
                                            setSubStatus(sub);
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
                                {CALLBACK_OPTIONS.map(sub =>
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

                {/* Remarks Section */}
                <View style={s.remarksSection}>
                    <Text style={s.sectionHeader}>Additional Remarks</Text>
                    <TextInput
                        style={s.remarksInput}
                        placeholder="Add some details about the applicant..."
                        placeholderTextColor="#94A3B8"
                        multiline
                        numberOfLines={4}
                        textAlignVertical="top"
                        value={remarks}
                        onChangeText={setRemarks}
                    />
                </View>

                {/* Call Recording Section - Only for manual calls and NOT for not_connected */}
                {callType === 'manual' && !isIvrCall && mainStatus !== 'not_connected' && (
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
                                    <Text style={s.recordingName} numberOfLines={1}>{recording.name}</Text>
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
                            <Text style={s.submitBtnText}>Submit Matchmaking Feedback</Text>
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
                                                    <Text style={s.extraLabel}>Driving License Sample:</Text>
                                                    <Image
                                                        source={{ uri: 'https://img.freepik.com/premium-vector/vector-driving-license-template-design-driver-id-card_123447-217.jpg' }}
                                                        style={s.extraImage}
                                                        resizeMode="cover"
                                                    />
                                                </View>
                                            )}
                                            {q.id === 2 && (
                                                <View style={s.extraDataBadge}>
                                                    <Ionicons name="time" size={14} color="#3B82F6" />
                                                    <Text style={s.extraDataText}>Profile Experience: <Text style={{ fontWeight: '800' }}>{leadData?.exp || 'N/A'}</Text></Text>
                                                </View>
                                            )}
                                            {q.id === 3 && (
                                                <View style={s.extraDataBadge}>
                                                    <FontAwesome6 name="trailer" size={12} color="#10B981" iconStyle="solid" />
                                                    <Text style={s.extraDataText}>Driver Trailer Type: <Text style={{ fontWeight: '800' }}>{leadData?.trailer_types || 'Not specified'}</Text></Text>
                                                </View>
                                            )}
                                            {q.id === 7 && (
                                                <View style={s.extraContainer}>
                                                    <Text style={s.extraLabel}>PAN Card:</Text>
                                                    <Image
                                                        source={{ uri: 'https://img.freepik.com/premium-vector/vector-driving-license-template-design-driver-id-card_123447-217.jpg' }}
                                                        style={s.extraImage}
                                                        resizeMode="cover"
                                                    />
                                                    <Text style={[s.extraLabel, { color: '#b9aa38ff', fontWeight: '800' }]}>Driving License check on Q1</Text>
                                                </View>
                                            )}
                                            {q.id === 14 && (
                                                <View style={[s.extraDataBadge, { backgroundColor: '#F0FDF4', borderColor: '#BBF7D0' }]}>
                                                    <Ionicons name="location" size={14} color="#16A34A" />
                                                    <Text style={[s.extraDataText, { color: '#166534' }]}>Preferred Location: <Text style={{ fontWeight: '800' }}>{leadData?.preferred_location || 'Kanpur / Mumbai'}</Text></Text>
                                                </View>
                                            )}
                                            {q.id === 21 && (
                                                <View style={[s.extraDataBadge, { backgroundColor: '#F5F3FF', borderColor: '#DDD6FE' }]}>
                                                    <Ionicons name="phone-portrait" size={14} color="#7C3AED" />
                                                    <Text style={[s.extraDataText, { color: '#5B21B6' }]}>App Usage: <Text style={{ fontWeight: '800' }}>Registered on TM App</Text></Text>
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
                            <TouchableOpacity style={s.sheetSubmitBtn} onPress={handleGreenlineSubmit}>
                                <Text style={s.sheetSubmitBtnText}>Complete Screening</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Job Brief Feedback Modal */}
            <JobBriefFeedbackModal
                visible={showJobBriefModal}
                onClose={() => setShowJobBriefModal(false)}
                jobId={jobBriefId || leadData?.tm_job_id || leadData?.job_id || leadData?.unique_id}
                prefillName={leadData?.transporter_name || leadData?.name || ''}
                jobData={leadData}
                leadData={leadData}
                callType={callType}
                onSubmit={(data) => {
                    setJobBriefData(data);
                    setShowJobBriefModal(false);
                    console.log('Job Brief Feedback saved:', data);
                }}
            />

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
                                <Text style={{ marginTop: 12, color: '#64748B' }}>Searching for recordings...</Text>
                            </View>
                        ) : (
                            <FlatList
                                data={filteredRecordings}
                                keyExtractor={(item, index) => `${item.path}-${index}`}
                                contentContainerStyle={{ padding: 12 }}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        style={s.recordingItem}
                                        onPress={() => handleSelectRecording(item)}
                                    >
                                        <View style={s.recordingItemIcon}>
                                            <Ionicons name="mic" size={20} color={Colors.primary} />
                                        </View>
                                        <View style={{ flex: 1, marginLeft: 12 }}>
                                            <Text style={s.recordingItemTitle} numberOfLines={1}>{item.title || 'Unknown'}</Text>
                                            <Text style={s.recordingItemFolder} numberOfLines={1}>{item.folder || 'Root'}</Text>
                                        </View>
                                        <Ionicons name="chevron-forward" size={18} color="#CBD5E1" />
                                    </TouchableOpacity>
                                )}
                                ListEmptyComponent={() => (
                                    <View style={{ padding: 40, alignItems: 'center' }}>
                                        <Ionicons name="musical-notes-outline" size={48} color="#E2E8F0" />
                                        <Text style={{ marginTop: 12, color: '#94A3B8', textAlign: 'center' }}>
                                            No recordings found matching your search.
                                        </Text>
                                    </View>
                                )}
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
        backgroundColor: '#EFF6FF',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#DBEAFE'
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '800',
        color: '#1E293B'
    },
    headerSubtitle: {
        fontSize: 12,
        color: '#64748B',
        marginTop: 2,
        fontWeight: '600'
    },
    scrollContent: {
        padding: 20
    },
    sectionHeader: {
        fontSize: 16,
        fontWeight: '800',
        color: '#1E293B',
        marginBottom: 16,
        marginTop: 10
    },
    mainStatusCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        marginBottom: 12,
        backgroundColor: '#FFFFFF'
    },
    mainRadioCircle: {
        width: 22,
        height: 22,
        borderRadius: 11,
        borderWidth: 2,
        marginRight: 12,
        justifyContent: 'center',
        alignItems: 'center'
    },
    mainStatusLabel: {
        fontSize: 15,
        fontWeight: '700'
    },
    subList: {
        marginLeft: 12,
        marginBottom: 20,
        paddingLeft: 12,
        borderLeftWidth: 1,
        borderLeftColor: '#E2E8F0'
    },
    subHeading: {
        fontSize: 13,
        fontWeight: '700',
        marginBottom: 10,
        marginTop: 4
    },
    radioCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 12,
        marginBottom: 6,
        borderWidth: 1,
        borderColor: '#F1F5F9'
    },
    radioCircle: {
        width: 18,
        height: 18,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: '#CBD5E1',
        marginRight: 10,
        justifyContent: 'center',
        alignItems: 'center'
    },
    radioInner: {
        width: 8,
        height: 8,
        borderRadius: 4
    },
    radioLabel: {
        fontSize: 13,
        fontWeight: '500',
        color: '#475569',
        flex: 1
    },
    remarksSection: {
        marginTop: 10,
        marginBottom: 20
    },
    remarksInput: {
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        padding: 14,
        fontSize: 14,
        color: '#1E293B',
        borderWidth: 1,
        borderColor: '#E2E8F0',
        minHeight: 120,
        marginTop: 8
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
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F1F5F9',
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 44
    },
    searchInput: {
        flex: 1,
        marginLeft: 8,
        fontSize: 14,
        color: '#1E293B',
        paddingVertical: 0
    },
    recordingItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9'
    },
    recordingItemIcon: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#EFF6FF',
        justifyContent: 'center',
        alignItems: 'center'
    },
    recordingItemTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1E293B'
    },
    recordingItemFolder: {
        fontSize: 12,
        color: '#94A3B8',
        marginTop: 2
    },
    footer: {
        padding: 16,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
        backgroundColor: '#FFFFFF'
    },
    submitBtn: {
        backgroundColor: Colors.primary,
        borderRadius: 16,
        height: 54,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4
    },
    submitBtnText: {
        color: '#FFFFFF',
        fontSize: 15,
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
    }
});

export default MatchmakingFeedbackScreen;
