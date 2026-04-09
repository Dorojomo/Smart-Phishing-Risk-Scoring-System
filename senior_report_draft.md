# Graduation Senior Project Report Draft

## Cover
- Title: Smart Phishing Risk Scoring System
- Student 1: OGUZHAN CELIK
- Student 2: MEHMET ALI KESKIN
- Student 3: MEHTAP SUEDA TURKOGLU
- Student 4: ALI ALTIN
- Supervisor: Asst. Prof. Dr. Murat Ak
- Month/Year: May 2026

## Team Roles
- Oğuzhan Çelik: Project management and integration
- Mehmet Ali Keskin: Data processing and model development
- Mehtap Süeda Türkoğlu: Extension management and testing
- Ali Altın: Threat analysis and reporting

## Project Core Answers
- System description: Smart Phishing Risk Scoring System is a multi-component cybersecurity platform designed to analyze URLs and estimate their phishing risk through a two-stage detection architecture. The first stage is a fast model that produces real-time risk scores by using lexical and structural URL features and a Bloom Filter assisted pre-screening mechanism, while the second stage is a deep model that performs a more comprehensive evaluation by incorporating richer signals such as WHOIS and network-based indicators. The system returns both a phishing decision and a risk score, provides SHAP-based interpretability for model outputs, and is supported by a web interface, scan history management, and a browser extension for practical daily use.
- Technologies used: The project was developed using a multi-service architecture. The user interface was built with React, Vite, Tailwind CSS, and Material UI. The backend layer was implemented with ASP.NET Core 8 Web API, Entity Framework Core, PostgreSQL, Redis, and JWT-based authentication. The artificial intelligence service was developed in Python with FastAPI, pandas, scikit-learn, XGBoost, Random Forest, Logistic Regression based meta-learning, SHAP for explainable AI, Bloom Filter based fast filtering, and an additional deep learning based analysis layer for advanced phishing evaluation. The detection pipeline combines lexical, structural, WHOIS, and network-oriented features. A Chrome Extension based on Manifest V3 was also integrated to support browser-side URL monitoring and instant risk indication.
- Dataset source: Legitimate websites were collected from trusted and high-traffic sources such as Tranco, Wikipedia, and popular brand websites. Phishing samples were collected from active public threat intelligence sources including PhishTank and URLhaus, enriched with manually added brand-spoofing examples such as faceb00k.com and public GitHub resources such as Phishing.Database.
- Main outcome: The most important outcome of the project is the successful development of a two-stage phishing risk scoring platform that combines fast real-time analysis with deeper threat evaluation. According to the candidate training results of the fast detection layer, the model achieved 95.49% accuracy, 95.52% macro precision, 95.39% macro recall, and 95.45% macro F1-score. The phishing recall was measured as 94.25%, while legitimate recall reached 96.53%. Feature impact analysis also showed that indicators such as suspicious keyword count, character entropy, longest token length, subdomain depth, and dot count played major roles in phishing detection, supporting the interpretability of the fast model. In addition, the system was designed with Bloom Filter assisted filtering for rapid screening and SHAP-based explainability to make model decisions more transparent. The deep analysis layer further extends the system by incorporating WHOIS and network-level signals, enabling a broader evaluation of suspicious targets beyond surface-level URL structure. Since the web ecosystem is highly dynamic, there is no static dataset that can fully represent all current and future URL characteristics, and constructing such a perfectly comprehensive dataset is not technically realistic. For this reason, the system should be considered as an evolving student project that can be continuously improved and updated through newly observed phishing patterns, feedback, and emerging threat intelligence sources.

## Approval Page
- Thesis title: Smart Phishing Risk Scoring System
- Student names: Oğuzhan Çelik, Mehmet Ali Keskin, Mehtap Süeda Türkoğlu, Ali Altın
- Supervisor title/name: Asst. Prof. Dr. Murat Ak
- Jury member 1:
- Jury member 2:
- Jury member 3:
- Jury member 4:

## Abstract
- English title: Smart Phishing Risk Scoring System
- Authors: Oğuzhan Çelik, Mehmet Ali Keskin, Mehtap Süeda Türkoğlu, Ali Altın
- Supervisor: Asst. Prof. Dr. Murat Ak
- Date and page count: May 2026; page count to be finalized
- Abstract text: Phishing attacks remain one of the most common and damaging cyber threats because malicious websites can closely imitate legitimate services and deceive users before traditional warning mechanisms become effective. This project presents a Smart Phishing Risk Scoring System designed to detect suspicious URLs through a two-stage analysis architecture. In the first stage, a fast detection layer performs real-time phishing assessment by extracting lexical and structural URL features such as suspicious keyword usage, character entropy, token length, subdomain depth, domain irregularities, and Bloom Filter assisted fast screening signals. In the second stage, a deep analysis layer extends detection capability by incorporating richer signals including WHOIS-based and network-oriented indicators in order to provide a more comprehensive evaluation of suspicious targets. The system was implemented as a multi-component platform including a web interface, browser extension, backend service, database, caching layer, and AI-based analysis service. In addition, SHAP-based explainability was used to improve the interpretability of model outputs and to better understand the contribution of important phishing-related features. For dataset construction, legitimate URLs were collected from trusted and high-traffic sources such as Tranco, Wikipedia, and major brand websites, while phishing samples were obtained from PhishTank, URLhaus, public phishing repositories, and manually curated brand-spoofing examples. Experimental results of the fast detection layer achieved 95.49% accuracy, 95.52% macro precision, 95.39% macro recall, and 95.45% macro F1-score. The proposed system demonstrates that combining real-time usability, explainability, browser-level monitoring, and deeper threat analysis can provide an effective and practical framework for phishing risk scoring. Due to the dynamic nature of the web, the system is designed to be continuously improved through newly observed attack patterns, feedback, and updated threat intelligence sources.
- Keywords: Bloom Filter, Browser Extension, Cybersecurity, Machine Learning, Phishing Detection, Risk Scoring, SHAP, URL Analysis

## Foreword
- Text: We would like to express our sincere gratitude to our supervisor, Asst. Prof. Dr. Murat Ak, for his valuable guidance, support, and encouragement throughout the development of this graduation senior project. His academic insight and continuous feedback played a significant role in shaping our work. We also would like to thank our teammates for their dedication, collaboration, and effort during every stage of the project. In addition, we gratefully acknowledge Serhat Ozan for his motivation and moral support during this process. As the netfilter team, we sincerely appreciate everyone who contributed to this project and supported us throughout this journey.

## Symbols and Abbreviations
- AI: Artificial Intelligence
- API: Application Programming Interface
- APWG: Anti-Phishing Working Group
- BERT: Bidirectional Encoder Representations from Transformers
- CPU: Central Processing Unit
- DNS: Domain Name System
- ENISA: European Union Agency for Cybersecurity
- GRU: Gated Recurrent Unit
- HTML: HyperText Markup Language
- JWT: JSON Web Token
- MLP: Multilayer Perceptron
- NLP: Natural Language Processing
- RF: Random Forest
- SHAP: SHapley Additive exPlanations
- TCN: Temporal Convolutional Network
- URL: Uniform Resource Locator
- WHOIS: Internet domain registration query protocol
- XAI: Explainable Artificial Intelligence
- XGB: Extreme Gradient Boosting

## List of Figures

## List of Tables

## 1. Introduction
Phishing remains one of the most persistent cybersecurity threats because the human factor continues to be the weakest point of even the most advanced digital systems. No matter how technically secure a platform is, attackers can still exploit users through social engineering techniques by manipulating trust, urgency, and familiarity. For this reason, phishing attacks cannot be addressed only through infrastructure-level protection; they must also be approached from the perspective of human awareness and decision-making.

Traditional phishing detection approaches, such as static rule-based systems, blacklists, and conventional signature-driven mechanisms, are often insufficient against modern attacks. These methods may work for previously identified threats, but they have limited effectiveness against newly generated phishing domains, brand impersonation strategies, and rapidly changing URL patterns. As phishing campaigns evolve continuously, there is a clear need for systems that can analyze suspicious targets more intelligently, adapt to new attack characteristics, and provide practical support for end users in real time.

The importance of phishing as a research and engineering problem comes from its hybrid nature. On the one hand, it is a technical problem involving malicious URLs, deceptive domains, infrastructure abuse, and continuously changing delivery mechanisms. On the other hand, it is a behavioral problem because the final success of the attack often depends on whether a user clicks, trusts, downloads, enters credentials, or ignores warning signs. This hybrid structure makes phishing more difficult to prevent than many conventional cyber threats. Even if a system is well protected at the network and application layers, a carefully crafted phishing campaign can still bypass purely technical controls by targeting user judgment directly.

Modern phishing campaigns also differ significantly from older, easier-to-detect attacks. Instead of relying only on crude misspellings or obviously suspicious domain names, threat actors now imitate well-known brands, registration patterns, login workflows, and visual structures with much greater precision. A phishing URL may include subdomain abuse, brand-like strings, shortened links, misleading tokens, query manipulation, or domain combinations that appear convincing at first glance. In many real-world cases, users are exposed to such links through messaging platforms, social media, search results, sponsored content, browser redirects, and compromised third-party services. This means that phishing detection systems must operate under realistic conditions where suspicious targets do not always look clearly malicious.

Another major challenge is the dynamic nature of phishing infrastructure. Attackers frequently rotate domains, reuse patterns across different campaigns, create slight lexical mutations of well-known brands, and exploit newly registered or short-lived infrastructure. As a result, a phishing detection approach that depends only on static blacklists or manually updated signatures will always face a delay between attack emergence and defensive coverage. This gap is especially dangerous in zero-day style phishing attempts, where the first set of targeted users may encounter malicious content before the domain or campaign is formally reported. Therefore, modern anti-phishing systems must be able to detect suspicious behavior from observable characteristics rather than waiting for exact prior identification.

For this reason, machine learning based phishing detection has become an important field of study. Unlike rigid rule-based systems, machine learning models can learn patterns from large collections of legitimate and phishing samples and generalize these patterns to previously unseen URLs. Feature-based approaches are particularly attractive because they can transform structural irregularities, lexical anomalies, and statistical signals into measurable inputs for classification. However, accuracy alone is not enough for a deployable anti-phishing system. A practical solution must also satisfy operational requirements such as low latency, scalability, explainability, and integration with real user workflows. If a detection system is too slow, too opaque, or too difficult to access, its value in real usage becomes limited.

This operational perspective is especially important in browser-centered protection scenarios. In daily internet use, phishing decisions often happen within seconds. A user opens a page, sees a familiar layout or brand name, and may immediately proceed to interact with the target. If detection happens too late, the protective value of the system decreases significantly. Therefore, real-time URL analysis, browser integration, and fast decision support are not merely implementation details; they are core requirements for effective protection. This is why practical phishing defense increasingly depends on architectures that combine efficient analysis pipelines, caching, lightweight screening, and user-facing explanation mechanisms.

This project was developed to address that need through a Smart Phishing Risk Scoring System that combines fast detection, deep analysis, and user-oriented explainability. The proposed system not only evaluates URLs by using machine learning and advanced feature analysis, but also aims to educate users by revealing the structural and behavioral indicators behind phishing attempts. In this way, the system contributes not only to threat detection, but also to improving the awareness and resilience of the human element, which is often the most vulnerable part of a security architecture.

The central design philosophy of this study is that phishing defense should not be reduced to a single binary classification output. A user often benefits more from understanding why a target is suspicious than from receiving a simple warning without context. For that reason, risk scoring and explainability are emphasized as core parts of the system. The project was designed to provide not only a phishing or legitimate label, but also an interpretable risk assessment supported by important indicators extracted from the URL and the broader analysis pipeline. This makes the system more suitable for educational use, user trust, and iterative improvement.

At the same time, the project recognizes that not all analysis stages should operate with the same computational cost. Some decisions must be made very quickly in order to support real-time browsing, while others can involve deeper inspection when more evidence is needed. This requirement motivated the two-stage architecture adopted in the project. The fast layer focuses on efficient and lightweight feature extraction for immediate risk estimation, while the deep layer extends the analysis with richer signals such as WHOIS-related and network-oriented evidence. In this way, the system attempts to balance responsiveness and analytical depth rather than sacrificing one for the other.

Another important motivation behind this work is the educational value of exposing phishing patterns to users. Since phishing attacks are deeply tied to manipulation and persuasion, the long-term improvement of security cannot depend only on automated filtering. Users who can recognize suspicious structures, domain inconsistencies, unusual tokens, and deceptive patterns become more resilient in future encounters, even outside the direct coverage of the system. Therefore, the present study considers phishing detection not only as a technical automation problem but also as an opportunity to support user awareness and safer digital behavior.

By integrating real-time scoring, browser-level monitoring, explainable outputs, and deeper threat analysis, the project seeks to build a practical defense mechanism against phishing attacks. Beyond identifying malicious links, it aims to help users understand why a target is suspicious so that they can make safer decisions in future encounters. Therefore, the project addresses phishing not only as a technical classification problem, but also as a human-centered cybersecurity problem.

In summary, the motivation of this project comes from the intersection of three critical realities: phishing remains operationally effective, conventional defenses are often too rigid for fast-changing attacks, and the user remains a decisive factor in the success or failure of social engineering attempts. Based on these realities, this study proposes a practical phishing risk scoring framework that integrates machine learning, browser-level protection, explainability, and extensible deeper analysis into a unified platform. The remainder of this report presents the related literature, explains the materials and methods used in the system, reports the obtained results, and discusses the overall contributions and limitations of the proposed approach.

## 2. Literature Review
Phishing has remained one of the most widespread cybercrime techniques because it targets both technical vulnerabilities and human decision-making. Industry reports consistently show that phishing continues to play a major role in credential theft, account compromise, and broader breach chains. IBM Security X-Force (2022), Verizon (2023), and ENISA (2022) emphasize that phishing is not only frequent but also operationally effective because attackers exploit urgency, trust, and brand familiarity. APWG (2024) further shows that phishing campaigns continue to evolve in scale and diversity, indicating that detection systems must address a rapidly changing threat landscape rather than a static and fully known problem space.

Early phishing detection research largely focused on blacklist-based approaches, manually engineered heuristics, and lexical URL analysis. These methods were attractive because of their simplicity and low computational cost, especially for browser-side or gateway-side deployment. Abdelhamid, Ayesh, and Thabtah (2013) demonstrated that lexical URL analysis can provide meaningful phishing detection capability without requiring full page rendering or heavy content inspection. This line of work remains important because URL-based features such as suspicious tokens, abnormal delimiters, subdomain manipulation, and entropy-related irregularities are still highly informative in practice. However, purely static or rule-only methods tend to become less effective when attackers rapidly rotate domains, mutate tokens, and create previously unseen patterns.

As phishing attacks became more diverse, the literature moved toward machine learning and hybrid detection strategies. Ensemble-based methods gained particular attention because they combine the strengths of different classifiers and often provide stronger generalization than a single model. The notes collected during the review process also pointed toward multilayer and stacked ensemble architectures as especially successful for phishing detection, which is consistent with the practical appeal of combining tree-based models and meta-learners. In related applied work, Thaçi et al. (2021) showed that machine learning based phishing detection can be effectively integrated into a Chrome extension, highlighting the relevance of lightweight classification for real-time end-user protection. Similarly, several implementation-oriented studies emphasized that browser extension based systems are valuable because they bring detection directly into the browsing workflow, allowing warning generation before the user meaningfully interacts with a malicious target.

Another major direction in the literature involves richer website understanding through visual, structural, and contextual analysis. Chen, Tseng, and Shieh (2020) showed that visual similarity is a meaningful signal because phishing websites often attempt to imitate the appearance of legitimate brands rather than only their URLs. This perspective broadens the field beyond lexical inspection and suggests that phishing detection may benefit from multiple complementary evidence sources. In practical systems, this has motivated architectures that combine URL features with page structure, DOM-level cues, script behavior, or brand-level contextual information. The review notes also highlighted browser-extension studies that retrieved domain age and registrar attributes through WHOIS queries and integrated them with URL features, reinforcing the idea that network-level and registration-level evidence can strengthen phishing risk assessment.

More recent work increasingly explores deep learning and transformer-based architectures for phishing detection. The literature reviewed in the notes included models based on character-level embeddings, gated recurrent units, transformer encoders, and DistilBERT-style architectures. These studies are important because phishing URLs and phishing-related text often rely on subtle character substitutions, token fragmentation, and obfuscation strategies that are not always fully captured by coarse hand-crafted features. Farhan (2025) reported strong phishing detection capability with an Enhanced DistilBERT based approach, while the broader literature on transformer-oriented URL and text analysis suggests that sequence-aware models can improve sensitivity to zero-day and obfuscated patterns. Nevertheless, these methods typically introduce higher computational cost, which creates a tradeoff between analytical depth and real-time deployability, especially for systems expected to operate in browser environments or CPU-constrained infrastructures.

Because of this tradeoff, scalability and real-time response became important research concerns alongside raw classification accuracy. The literature and the extracted review notes repeatedly emphasized asynchronous execution, caching, and modular service design as practical requirements for deployable phishing defense systems. Real-time extension architectures frequently rely on an API bridge, background workers, message queues, and databases for logging and user-specific history. These design choices matter because a phishing detection tool is only useful if it can respond before the user submits credentials or continues interaction with a deceptive page. This practical concern explains why efficient models such as Random Forest and XGBoost remain highly relevant even in a period dominated by deep learning research.

Explainability also became increasingly important in modern phishing detection literature. In security-sensitive applications, users and developers benefit from understanding why a system labels a target as suspicious. Lundberg and Lee (2017) introduced SHAP as a unified framework for interpreting model predictions, and this work has become highly influential in explainable AI. In the phishing context, explainability is valuable not only for model debugging but also for user education, because showing which features contributed to risk can improve awareness of suspicious patterns. This is especially aligned with systems that aim to strengthen the human factor rather than only automate classification in the background.

Efficiency-oriented filtering methods likewise have an important place in deployable security systems. Bloom's foundational study on probabilistic hash-based filtering (Bloom 1970) established the theoretical basis for memory-efficient membership testing with acceptable error tradeoffs. Although Bloom Filters are not phishing classifiers by themselves, they are well suited for pre-screening, cache support, and lightweight filtering stages in high-volume environments. In phishing defense pipelines, this makes them particularly useful for reducing the overhead of repeated checks and accelerating early-stage decisions before heavier analysis is performed.

The collected literature therefore points toward a clear architectural conclusion. Threat reports justify the urgency of the problem; lexical URL studies justify fast feature-based analysis; browser-extension research supports real-time deployment; visual and contextual studies motivate richer evidence sources; transformer and deep learning research motivate a second, deeper analysis path; and SHAP plus Bloom Filter research support interpretability and efficiency. For this reason, the proposed Smart Phishing Risk Scoring System was positioned as a hybrid platform that combines a fast ensemble-based detection layer, a deeper extensible analysis layer, browser-level monitoring, explainable outputs, and practical system components such as caching and scan history management. In this sense, the present study is not isolated from prior work, but rather synthesizes multiple research directions into a single operational framework.

## 3. Material and Method
The fast detection layer was designed for low-latency phishing analysis by using lightweight URL-based indicators that can be extracted in real time. The feature set was grouped into three main categories. The first group consisted of binary risk indicators such as IP address usage in the URL, URL shortening service presence, the existence of the `@` symbol, brand spoofing attempts, brand mismatch patterns in subdomains and paths, and suspicious top-level domains. The second group included lexical and statistical characteristics such as suspicious keyword count, character entropy, longest token length, special character ratio, dot count, and percent-encoding ratio. The third group focused on structural characteristics, including query parameter count and subdomain depth. In addition, suspicious keyword dictionaries, brand lists, suspicious TLD lists, and domain tokenization rules were used to support rule-assisted feature extraction.

The fast model was trained through a staged ensemble learning workflow. After feature extraction, the dataset was cleaned by removing incomplete rows and normalizing labels into a binary phishing-versus-legitimate structure. The cleaned dataset was then divided into stratified training, validation, and test sets with an 80/10/10 ratio. In the first stage, Random Forest and XGBoost models were separately optimized through hyperparameter tuning. In the second stage, both tuned base models were trained and their probability outputs on the validation set were used to generate meta-level training data. In the third stage, a Logistic Regression meta-learner was trained on these base-model outputs in order to produce the final ensemble decision. In the final stage, the whole stacked model was evaluated on an unseen blind test set.

The deep analysis layer was designed to extend the decision capability of the system beyond surface-level lexical signals. In this layer, the architecture incorporates WHOIS-based and network-oriented evidence to support a richer security assessment of suspicious targets. Rather than being restricted to a narrow fixed feature list, this layer was intentionally designed as a modular and extensible analysis stage so that new indicators can be integrated as phishing tactics evolve. This design choice allows the system to remain adaptable against the changing structure of real-world phishing campaigns.

To improve speed and efficiency, a Bloom Filter based mechanism was integrated into the fast analysis stage as a lightweight pre-screening component. This allowed the system to reduce unnecessary computational overhead before heavier analysis steps and helped improve response time in practical real-time usage scenarios.

To improve transparency and user trust, SHAP-based explainability was used for both the fast model and the deep model. This explainability layer helped identify which features contributed most to the final decision and made the prediction process more interpretable for both developers and end users.

## 4. Results
The experimental results demonstrate that the proposed Smart Phishing Risk Scoring System achieved strong performance in phishing URL detection. According to the evaluation results obtained from the fast detection layer, the model reached 95.49% accuracy, 95.52% macro precision, 95.39% macro recall, and 95.45% macro F1-score on the blind test set. In class-based evaluation, phishing recall was measured as 94.25%, while legitimate recall reached 96.53%. These results indicate that the proposed ensemble approach was successful in distinguishing malicious and legitimate URLs with a high level of consistency.

Feature impact analysis also provided important insights into the behavior of the system. The results showed that suspicious keyword count, character entropy, longest token length, subdomain depth, and dot count were among the most influential indicators in phishing detection. This finding suggests that both lexical abnormality and structural manipulation remain highly relevant characteristics in malicious URL generation. In addition, the explainability layer helped interpret how these features contributed to final predictions and improved the transparency of the decision-making process.

From a system perspective, the project successfully combined machine learning based detection with practical usability components. The browser extension enabled direct URL monitoring during user navigation, while the web interface and backend services supported scan requests, result storage, and history tracking. Bloom Filter assisted filtering also contributed to faster preliminary screening and improved the efficiency of the fast analysis layer. As a result, the system did not only produce accurate predictions, but also provided a usable framework for real-time phishing risk assessment.

Although the performance results were highly promising, the experiments also confirmed that phishing detection remains a dynamic and evolving problem. Because web structures, attack patterns, and deceptive domain generation strategies continuously change, no fixed dataset can perfectly represent all possible phishing scenarios. Therefore, the obtained results should be interpreted as a strong and practical outcome within the current dataset and experimental environment, while also emphasizing the importance of continuous updates, feedback integration, and future dataset expansion.

## 5. Conclusions
The Smart Phishing Risk Scoring System presented in this study demonstrated that phishing detection can be addressed effectively through a practical combination of machine learning, explainability, and real-time system integration. By combining a fast detection layer with a deeper analysis layer, the proposed architecture was designed to balance speed, analytical depth, and usability. The system not only produced strong classification performance on phishing URL detection, but also transformed these predictions into a usable security tool through its web platform, backend services, browser extension, and risk scoring mechanism.

One of the main contributions of this project is that it approaches phishing not only as a classification problem, but also as a human-centered cybersecurity problem. Since the human factor is often the weakest part of any security system, the project aims to support users in recognizing suspicious patterns and making safer decisions. In this sense, the system contributes both to automated threat detection and to user awareness by making phishing-related indicators more visible and understandable.

Another important contribution of the project is its extensible architecture. The use of ensemble learning, Bloom Filter assisted fast screening, SHAP-based explainability, and modular deep analysis allows the system to remain adaptable as phishing tactics continue to evolve. This is especially important because the web ecosystem is highly dynamic, and phishing campaigns continuously change in terms of URL structure, domain deception strategies, and operational behavior. Therefore, no static dataset can perfectly represent the full range of real-world phishing attempts.

In conclusion, the proposed system provided a strong and practical framework for phishing risk scoring under the current dataset and implementation scope. The obtained results indicate that combining fast response, deeper analysis, and explainable decision support can offer meaningful advantages in phishing detection. As a student project, this work also establishes a solid foundation for continuous improvement through updated datasets, newly observed attack patterns, richer threat intelligence, and expanded analysis capabilities.

## 6. References
1. IBM Security X-Force. 2022. Threat Intelligence Index 2022. IBM Corporation.

2. Anti-Phishing Working Group (APWG). 2024. Phishing Activity Trends Report - 2024 Q1. APWG.

3. Thaci, L., Gashi, M., Kurti, F., et al. 2021. Efficient Chrome Extension for Phishing Detection Using Machine Learning Techniques. Proceedings of the 27th IEEE International Conference on Information Technology, pp. 1-6.

4. Chen, J.-L., Tseng, C.-Y., and Shieh, S. 2020. Intelligent Visual Similarity-Based Phishing Websites Detection. Sensors, 20(23): 6860.

5. Abuse.ch. 2025. URLhaus Dataset. https://urlhaus.abuse.ch/browse/ [Accessed on: 2025].

6. OpenPhish. 2025. OpenPhish Premium Feed - API Documentation. https://openphish.com/ [Accessed on: 2025].

7. PhishTank. 2025. Developer API Guide. https://phishtank.org/developer_info.php [Accessed on: 2025].

8. Abdelhamid, N., Ayesh, A., and Thabtah, F. 2013. A Novel Lexical URL Analysis-Based Phishing Detection Approach. Expert Systems with Applications, 40(11): 4697-4703.

9. Verizon. 2023. 2023 Data Breach Investigations Report. Verizon Enterprise.

10. European Union Agency for Cybersecurity (ENISA). 2022. Phishing - Landscape, Impact and Mitigation Measures. ENISA Analysis Report.

11. Mendeley Data. 2025. Digital Commons Data API. https://data.mendeley.com [Accessed on: 2025].

12. Lundberg, S. M., and Lee, S.-I. 2017. A Unified Approach to Interpreting Model Predictions. Advances in Neural Information Processing Systems, 30.

13. Bloom, B. H. 1970. Space/time Trade-offs in Hash Coding with Allowable Errors. Communications of the ACM, 13(7): 422-426.

14. Chen, T., and Guestrin, C. 2016. XGBoost: A Scalable Tree Boosting System. Proceedings of the 22nd ACM SIGKDD International Conference on Knowledge Discovery and Data Mining, pp. 785-794.

15. Farhan, H. A. 2025. Robust and Accurate Phishing Detection Using Enhanced DistilBERT: A Transformer-Based Approach.

16. PhishTank. 2025. Official Website. https://phishtank.org/ [Accessed on: 2025].

17. URLhaus. 2025. Official Website. https://urlhaus.abuse.ch/ [Accessed on: 2025].

18. Phishing.Database. 2025. GitHub Repository. https://github.com/Phishing-Database/Phishing.Database [Accessed on: 2025].

## Curriculum Vitae
- Student 1: Oğuzhan Çelik was born on July 31, 2002, in Fatih, Istanbul. He completed his secondary education at Keşap Science High School. In 2021, he enrolled in the Department of Computer Engineering at Akdeniz University.
- Student 2: Mehmet Ali Keskin was born on July 23, 2003, in Yüreğir, Adana. He completed his secondary education at Mehmet Özöncel Anatolian High School. In 2021, he enrolled in the Department of Computer Engineering at Akdeniz University.
- Student 3: Mehtap Süeda Türkoğlu was born on May 8, 2004, in Odunpazarı, Eskişehir. She completed her secondary education at 4gen Anatolian High School. In 2022, she enrolled in the Department of Computer Engineering at Akdeniz University.
- Student 4: Ali Altın was born on March 14, 2002, in Finike, Antalya. He completed his secondary education at Metin-Nuran Çakallıklı Anatolian High School. In 2021, he enrolled in the Department of Computer Engineering at Akdeniz University.
