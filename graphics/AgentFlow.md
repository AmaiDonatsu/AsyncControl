```mermaid
flowchart TD
    %% Styles
    classDef process fill:#e1f5fe,stroke:#01579b,stroke-width:2px,color:#000;
    classDef decision fill:#fff9c4,stroke:#fbc02d,stroke-width:2px,color:#000;
    classDef terminator fill:#ffebee,stroke:#c62828,stroke-width:2px,color:#000;
    classDef ai fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px,stroke-dasharray: 5 5,color:#000;
    classDef external fill:#e0f2f1,stroke:#00695c,stroke-width:2px,color:#000;

    Start([👤 User Input]) -->|Trigger| UseAgent[useAgent Hook]
    UseAgent -->|Validate| AgentEntry[agent Entry]
    
    subgraph Init [🔍 Initialization & Classification]
        direction TB
        AgentEntry --> GetContext[Gather Context\nFrame + UI]
        GetContext --> Classifier{{"🧠 Classifier\n(Chat vs Action)"}}
    end

    Classifier -->|Chat/Question| ChatResp[💬 Generate Response]
    ChatResp --> End([🏁 End])

    Classifier -->|Action Request| InitLoop[Initialize Action Loop]

    subgraph AgentLoop [🔄 Autonomous Agent Loop]
        direction TB
        
        subgraph Planning [📝 Planning Phase]
            InitLoop --> Summarizer["🧠 Summarizer\n(Define Goal)"]
            Summarizer --> ChatContext["🧠 Chat Context\n(Refine Goal)"]
        end

        ChatContext --> LoopStart((Start Iteration))
        LoopFeedback --> LoopStart

        subgraph Perception [👀 Perception & Context]
            LoopStart --> SmartSel["🧠 Smart Selectors\n(Filter UI & Screenshots)"]
            SmartSel --> Formatter[Input Formatter\n(Build Prompt)]
        end

        subgraph Action [⚡ Decision & Execution]
            Formatter --> Writer["🧠 Command Writer\n(Reasoning & Code)"]
            Writer --> Interpreter[⚙️ Interpreter\n(Execute Command)]
            Interpreter -->|Wait| DeviceAction[📱 Device Interaction]
            DeviceAction -->|Feedback| NewState[Get New State\n(UI + Image)]
        end

        subgraph Review [🧐 Verification & Audit]
            NewState --> Verifier["🧠 Verifier\n(Check Last Step)"]
            Verifier --> Auditor{{"🧠 Auditor\n(Goal Met?)"}}
        end
        
        Auditor -->|❌ No| MaxCheck{Max Iterations?}
        MaxCheck -->|No| LoopFeedback[Prepare Next Step]
        MaxCheck -->|Yes| MaxReached[⚠️ Max Reached]
    end

    Auditor -->|✅ Yes| Success[🎉 Success]
    
    Success --> Report[📄 Generate Final Report]
    MaxReached --> Report
    Report --> End

    %% Apply Styles
    class Start,End,LoopStart terminator;
    class Classifier,Auditor,MaxCheck decision;
    class Summarizer,ChatContext,SmartSel,Writer,Verifier,Classifier,Auditor ai;
    class UseAgent,AgentEntry,GetContext,InitLoop,Formatter,Interpreter,Report process;
    class DeviceAction,NewState external;
```
