export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      bonus_punkte: {
        Row: {
          datum: string
          erstellt_am: string
          grund: string
          id: number
          partner_id: string
          punkte: number
        }
        Insert: {
          datum: string
          erstellt_am?: string
          grund?: string
          id?: never
          partner_id: string
          punkte: number
        }
        Update: {
          datum?: string
          erstellt_am?: string
          grund?: string
          id?: never
          partner_id?: string
          punkte?: number
        }
        Relationships: []
      }
      boosts: {
        Row: {
          datum: string | null
          faktor: number
          id: number
          name: string
          wochenende: boolean
        }
        Insert: {
          datum?: string | null
          faktor: number
          id?: never
          name?: string
          wochenende?: boolean
        }
        Update: {
          datum?: string | null
          faktor?: number
          id?: never
          name?: string
          wochenende?: boolean
        }
        Relationships: []
      }
      bot_log: {
        Row: {
          am: string
          an: string
          empfaenger: number
          gesendet: number
          id: number
          schluessel: string
          text: string
        }
        Insert: {
          am?: string
          an: string
          empfaenger?: number
          gesendet?: number
          id?: never
          schluessel?: string
          text: string
        }
        Update: {
          am?: string
          an?: string
          empfaenger?: number
          gesendet?: number
          id?: never
          schluessel?: string
          text?: string
        }
        Relationships: []
      }
      bot_nachricht: {
        Row: {
          aktiv: boolean
          geaendert_am: string
          schluessel: string
          text: string | null
        }
        Insert: {
          aktiv?: boolean
          geaendert_am?: string
          schluessel: string
          text?: string | null
        }
        Update: {
          aktiv?: boolean
          geaendert_am?: string
          schluessel?: string
          text?: string | null
        }
        Relationships: []
      }
      bot_stand: {
        Row: {
          geaendert_am: string
          schluessel: string
          wert: Json
        }
        Insert: {
          geaendert_am?: string
          schluessel: string
          wert: Json
        }
        Update: {
          geaendert_am?: string
          schluessel?: string
          wert?: Json
        }
        Relationships: []
      }
      bws_monat: {
        Row: {
          anmerkung: string | null
          bereich: string | null
          bws: number
          id: number
          monat: string
          name_roh: string
          partner_id: string | null
        }
        Insert: {
          anmerkung?: string | null
          bereich?: string | null
          bws?: number
          id?: never
          monat: string
          name_roh: string
          partner_id?: string | null
        }
        Update: {
          anmerkung?: string | null
          bereich?: string | null
          bws?: number
          id?: never
          monat?: string
          name_roh?: string
          partner_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bws_monat_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
        ]
      }
      eigene_aufgabe: {
        Row: {
          datum: string
          erledigt: boolean
          erledigt_am: string | null
          erstellt_am: string
          geloescht_am: string | null
          id: number
          mitgenommen_von: number | null
          partner_id: string
          text: string
        }
        Insert: {
          datum: string
          erledigt?: boolean
          erledigt_am?: string | null
          erstellt_am?: string
          geloescht_am?: string | null
          id?: never
          mitgenommen_von?: number | null
          partner_id: string
          text: string
        }
        Update: {
          datum?: string
          erledigt?: boolean
          erledigt_am?: string | null
          erstellt_am?: string
          geloescht_am?: string | null
          id?: never
          mitgenommen_von?: number | null
          partner_id?: string
          text?: string
        }
        Relationships: [
          {
            foreignKeyName: "eigene_aufgabe_mitgenommen_von_fkey"
            columns: ["mitgenommen_von"]
            isOneToOne: false
            referencedRelation: "eigene_aufgabe"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "eigene_aufgabe_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
        ]
      }
      einarbeitung_schritte: {
        Row: {
          aktiv: boolean
          hinweis: string
          reihenfolge: number
          schluessel: string
          schritt: string
        }
        Insert: {
          aktiv?: boolean
          hinweis?: string
          reihenfolge?: number
          schluessel: string
          schritt: string
        }
        Update: {
          aktiv?: boolean
          hinweis?: string
          reihenfolge?: number
          schluessel?: string
          schritt?: string
        }
        Relationships: []
      }
      einarbeitung_status: {
        Row: {
          partner_id: string
          schluessel: string
          zeitpunkt: string
        }
        Insert: {
          partner_id: string
          schluessel: string
          zeitpunkt?: string
        }
        Update: {
          partner_id?: string
          schluessel?: string
          zeitpunkt?: string
        }
        Relationships: [
          {
            foreignKeyName: "einarbeitung_status_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
        ]
      }
      einstellung: {
        Row: {
          schluessel: string
          wert: string
        }
        Insert: {
          schluessel: string
          wert: string
        }
        Update: {
          schluessel?: string
          wert?: string
        }
        Relationships: []
      }
      eintrag: {
        Row: {
          akademie_ausbildung: number
          akademie_roleplay: number
          akademie_woche: number
          akquise_h: number
          antworten: number
          arbeitszeit_h: number
          bws: number
          datum: string
          eoa: number
          gespeichert_am: string
          id: number
          ig: number
          kanal: string | null
          kg_stattgefunden: number
          kontakte: number
          mandanten: number
          notiz: string | null
          og: number
          owe: number
          partner_id: string
          punkte: number
          quelle: string
          service: number
          storno: number
          swe: number
          t0: number
          t1: number
          t2: number
          t3: number
          telefonat_mandant: number
          telefonat_partner: number
          telefonat_terminiert: number
          vertraege: number
        }
        Insert: {
          akademie_ausbildung?: number
          akademie_roleplay?: number
          akademie_woche?: number
          akquise_h?: number
          antworten?: number
          arbeitszeit_h?: number
          bws?: number
          datum: string
          eoa?: number
          gespeichert_am?: string
          id?: never
          ig?: number
          kanal?: string | null
          kg_stattgefunden?: number
          kontakte?: number
          mandanten?: number
          notiz?: string | null
          og?: number
          owe?: number
          partner_id: string
          punkte?: number
          quelle?: string
          service?: number
          storno?: number
          swe?: number
          t0?: number
          t1?: number
          t2?: number
          t3?: number
          telefonat_mandant?: number
          telefonat_partner?: number
          telefonat_terminiert?: number
          vertraege?: number
        }
        Update: {
          akademie_ausbildung?: number
          akademie_roleplay?: number
          akademie_woche?: number
          akquise_h?: number
          antworten?: number
          arbeitszeit_h?: number
          bws?: number
          datum?: string
          eoa?: number
          gespeichert_am?: string
          id?: never
          ig?: number
          kanal?: string | null
          kg_stattgefunden?: number
          kontakte?: number
          mandanten?: number
          notiz?: string | null
          og?: number
          owe?: number
          partner_id?: string
          punkte?: number
          quelle?: string
          service?: number
          storno?: number
          swe?: number
          t0?: number
          t1?: number
          t2?: number
          t3?: number
          telefonat_mandant?: number
          telefonat_partner?: number
          telefonat_terminiert?: number
          vertraege?: number
        }
        Relationships: [
          {
            foreignKeyName: "eintrag_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
        ]
      }
      eintrag_protokoll: {
        Row: {
          datum: string
          eoa: number
          id: number
          kg_stattgefunden: number
          kontakte: number
          partner_id: string
          quelle: string
          t0: number
          t1: number
          telefonat_terminiert: number
          zeitpunkt: string
        }
        Insert: {
          datum: string
          eoa?: number
          id?: never
          kg_stattgefunden?: number
          kontakte?: number
          partner_id: string
          quelle?: string
          t0?: number
          t1?: number
          telefonat_terminiert?: number
          zeitpunkt?: string
        }
        Update: {
          datum?: string
          eoa?: number
          id?: never
          kg_stattgefunden?: number
          kontakte?: number
          partner_id?: string
          quelle?: string
          t0?: number
          t1?: number
          telefonat_terminiert?: number
          zeitpunkt?: string
        }
        Relationships: [
          {
            foreignKeyName: "eintrag_protokoll_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
        ]
      }
      fk_notiz: {
        Row: {
          autor_id: string | null
          datum: string
          erledigt: boolean
          erstellt_am: string
          id: number
          partner_id: string
          text: string
          vereinbarung: string | null
          wiedervorlage: string | null
        }
        Insert: {
          autor_id?: string | null
          datum: string
          erledigt?: boolean
          erstellt_am?: string
          id?: never
          partner_id: string
          text: string
          vereinbarung?: string | null
          wiedervorlage?: string | null
        }
        Update: {
          autor_id?: string | null
          datum?: string
          erledigt?: boolean
          erstellt_am?: string
          id?: never
          partner_id?: string
          text?: string
          vereinbarung?: string | null
          wiedervorlage?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_notiz_autor_id_fkey"
            columns: ["autor_id"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_notiz_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
        ]
      }
      fuehrung: {
        Row: {
          einstellung: string
          erklaerung: string
          wert: string
        }
        Insert: {
          einstellung: string
          erklaerung?: string
          wert?: string
        }
        Update: {
          einstellung?: string
          erklaerung?: string
          wert?: string
        }
        Relationships: []
      }
      kanaele: {
        Row: {
          name: string
          reihenfolge: number
        }
        Insert: {
          name: string
          reihenfolge?: number
        }
        Update: {
          name?: string
          reihenfolge?: number
        }
        Relationships: []
      }
      kontakt: {
        Row: {
          erstellt_am: string
          geaendert_am: string
          hinzugefuegt_am: string | null
          id: number
          in_app_geaendert_am: string | null
          kontakt: string | null
          letzter_kontakt: string | null
          naechster_schritt: string | null
          name: string
          notiz: string | null
          partner_id: string
          quelle: string | null
          quelle_eintrag: string
          status: string
          typ: string
          wiedervorlage: string | null
          zeile: number | null
        }
        Insert: {
          erstellt_am?: string
          geaendert_am?: string
          hinzugefuegt_am?: string | null
          id?: never
          in_app_geaendert_am?: string | null
          kontakt?: string | null
          letzter_kontakt?: string | null
          naechster_schritt?: string | null
          name: string
          notiz?: string | null
          partner_id: string
          quelle?: string | null
          quelle_eintrag?: string
          status?: string
          typ?: string
          wiedervorlage?: string | null
          zeile?: number | null
        }
        Update: {
          erstellt_am?: string
          geaendert_am?: string
          hinzugefuegt_am?: string | null
          id?: never
          in_app_geaendert_am?: string | null
          kontakt?: string | null
          letzter_kontakt?: string | null
          naechster_schritt?: string | null
          name?: string
          notiz?: string | null
          partner_id?: string
          quelle?: string | null
          quelle_eintrag?: string
          status?: string
          typ?: string
          wiedervorlage?: string | null
          zeile?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "kontakt_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
        ]
      }
      kontakt_aenderung: {
        Row: {
          basis_naechster: string | null
          basis_notiz: string | null
          basis_status: string | null
          geaendert_am: string
          naechster_schritt: string | null
          name: string
          notiz: string | null
          partner_id: string
          status: string | null
          wiedervorlage: string | null
          zeile: number
        }
        Insert: {
          basis_naechster?: string | null
          basis_notiz?: string | null
          basis_status?: string | null
          geaendert_am?: string
          naechster_schritt?: string | null
          name: string
          notiz?: string | null
          partner_id: string
          status?: string | null
          wiedervorlage?: string | null
          zeile: number
        }
        Update: {
          basis_naechster?: string | null
          basis_notiz?: string | null
          basis_status?: string | null
          geaendert_am?: string
          naechster_schritt?: string | null
          name?: string
          notiz?: string | null
          partner_id?: string
          status?: string | null
          wiedervorlage?: string | null
          zeile?: number
        }
        Relationships: [
          {
            foreignKeyName: "kontakt_aenderung_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
        ]
      }
      level: {
        Row: {
          farbe: string | null
          in_folge: boolean
          kg_stattgefunden: number
          kg_stattgefunden_zusatz: number
          laengste_serie: number
          liga: string
          monate: number
          punkte: number
          reihenfolge: number
          standard: string | null
          stufe: string
          t1: number
          tage_100_eoa: number
          tagesplan_100_tage: number
          termine_gelegt: number
          zusatz_monate: number
          zusatz_standard: string | null
        }
        Insert: {
          farbe?: string | null
          in_folge?: boolean
          kg_stattgefunden?: number
          kg_stattgefunden_zusatz?: number
          laengste_serie?: number
          liga: string
          monate?: number
          punkte?: number
          reihenfolge: number
          standard?: string | null
          stufe?: string
          t1?: number
          tage_100_eoa?: number
          tagesplan_100_tage?: number
          termine_gelegt?: number
          zusatz_monate?: number
          zusatz_standard?: string | null
        }
        Update: {
          farbe?: string | null
          in_folge?: boolean
          kg_stattgefunden?: number
          kg_stattgefunden_zusatz?: number
          laengste_serie?: number
          liga?: string
          monate?: number
          punkte?: number
          reihenfolge?: number
          standard?: string | null
          stufe?: string
          t1?: number
          tage_100_eoa?: number
          tagesplan_100_tage?: number
          termine_gelegt?: number
          zusatz_monate?: number
          zusatz_standard?: string | null
        }
        Relationships: []
      }
      monats_standards: {
        Row: {
          rtgsc_tage: number
          standard: string
          tage_100_eoa: number
          tagesplan_tage: number
        }
        Insert: {
          rtgsc_tage?: number
          standard: string
          tage_100_eoa?: number
          tagesplan_tage?: number
        }
        Update: {
          rtgsc_tage?: number
          standard?: string
          tage_100_eoa?: number
          tagesplan_tage?: number
        }
        Relationships: []
      }
      partner: {
        Row: {
          aktiv: boolean
          archiv_grund: string | null
          archiviert_am: string | null
          email: string | null
          erstellt_am: string
          fk_extern: string | null
          fk_id: string | null
          fuehrungskraft: boolean
          geaendert_am: string
          id: string
          level_min: number | null
          name: string
          position: string | null
          rolle: string
          telegram_chat_id: string | null
          telegram_code: string | null
          typ: string | null
          user_id: string | null
          wochenziel: number
        }
        Insert: {
          aktiv?: boolean
          archiv_grund?: string | null
          archiviert_am?: string | null
          email?: string | null
          erstellt_am?: string
          fk_extern?: string | null
          fk_id?: string | null
          fuehrungskraft?: boolean
          geaendert_am?: string
          id?: string
          level_min?: number | null
          name: string
          position?: string | null
          rolle?: string
          telegram_chat_id?: string | null
          telegram_code?: string | null
          typ?: string | null
          user_id?: string | null
          wochenziel?: number
        }
        Update: {
          aktiv?: boolean
          archiv_grund?: string | null
          archiviert_am?: string | null
          email?: string | null
          erstellt_am?: string
          fk_extern?: string | null
          fk_id?: string | null
          fuehrungskraft?: boolean
          geaendert_am?: string
          id?: string
          level_min?: number | null
          name?: string
          position?: string | null
          rolle?: string
          telegram_chat_id?: string | null
          telegram_code?: string | null
          typ?: string | null
          user_id?: string | null
          wochenziel?: number
        }
        Relationships: [
          {
            foreignKeyName: "partner_fk_id_fkey"
            columns: ["fk_id"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
        ]
      }
      plan_anfrage: {
        Row: {
          am: string
          antwort: string | null
          entschieden_am: string | null
          entschieden_von: string | null
          grund: string
          id: number
          monat: string
          partner_id: string
          status: string
          texte: Json
          von: string | null
          ziele: Json
        }
        Insert: {
          am?: string
          antwort?: string | null
          entschieden_am?: string | null
          entschieden_von?: string | null
          grund: string
          id?: never
          monat: string
          partner_id: string
          status?: string
          texte?: Json
          von?: string | null
          ziele?: Json
        }
        Update: {
          am?: string
          antwort?: string | null
          entschieden_am?: string | null
          entschieden_von?: string | null
          grund?: string
          id?: never
          monat?: string
          partner_id?: string
          status?: string
          texte?: Json
          von?: string | null
          ziele?: Json
        }
        Relationships: [
          {
            foreignKeyName: "plan_anfrage_entschieden_von_fkey"
            columns: ["entschieden_von"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plan_anfrage_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plan_anfrage_von_fkey"
            columns: ["von"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
        ]
      }
      plan_sperre: {
        Row: {
          gesperrt_am: string
          gesperrt_von: string | null
          monat: string
          partner_id: string
        }
        Insert: {
          gesperrt_am?: string
          gesperrt_von?: string | null
          monat: string
          partner_id: string
        }
        Update: {
          gesperrt_am?: string
          gesperrt_von?: string | null
          monat?: string
          partner_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "plan_sperre_gesperrt_von_fkey"
            columns: ["gesperrt_von"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plan_sperre_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
        ]
      }
      plan_text: {
        Row: {
          art: string
          commitment: string | null
          id: number
          monat: string
          partner_id: string
          reihenfolge: number
          text: string
        }
        Insert: {
          art: string
          commitment?: string | null
          id?: never
          monat: string
          partner_id: string
          reihenfolge?: number
          text: string
        }
        Update: {
          art?: string
          commitment?: string | null
          id?: never
          monat?: string
          partner_id?: string
          reihenfolge?: number
          text?: string
        }
        Relationships: [
          {
            foreignKeyName: "plan_text_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
        ]
      }
      plan_ziel: {
        Row: {
          geaendert_am: string
          geaendert_von: string | null
          monat: string
          partner_id: string
          rubrik: string
          ziel: number
        }
        Insert: {
          geaendert_am?: string
          geaendert_von?: string | null
          monat: string
          partner_id: string
          rubrik: string
          ziel: number
        }
        Update: {
          geaendert_am?: string
          geaendert_von?: string | null
          monat?: string
          partner_id?: string
          rubrik?: string
          ziel?: number
        }
        Relationships: [
          {
            foreignKeyName: "plan_ziel_geaendert_von_fkey"
            columns: ["geaendert_von"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "plan_ziel_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
        ]
      }
      planung_datei: {
        Row: {
          blatt: string | null
          blatt_name: string | null
          datei_id: string
          ersatz_blatt: string | null
          fehler: string | null
          geaendert_am: string | null
          gelesen_am: string
          ist: number
          monat_ziele: number
          partner_id: string
          partnerziele: number
          potenziale: number
          urs: number
          ziele: number
          ziele_ersatz: Json | null
        }
        Insert: {
          blatt?: string | null
          blatt_name?: string | null
          datei_id: string
          ersatz_blatt?: string | null
          fehler?: string | null
          geaendert_am?: string | null
          gelesen_am?: string
          ist?: number
          monat_ziele?: number
          partner_id: string
          partnerziele?: number
          potenziale?: number
          urs?: number
          ziele?: number
          ziele_ersatz?: Json | null
        }
        Update: {
          blatt?: string | null
          blatt_name?: string | null
          datei_id?: string
          ersatz_blatt?: string | null
          fehler?: string | null
          geaendert_am?: string | null
          gelesen_am?: string
          ist?: number
          monat_ziele?: number
          partner_id?: string
          partnerziele?: number
          potenziale?: number
          urs?: number
          ziele?: number
          ziele_ersatz?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "planung_datei_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: true
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
        ]
      }
      planung_zelle: {
        Row: {
          blatt: string
          formel: boolean
          partner_id: string
          spalte: number
          wert: string
          zeile: number
        }
        Insert: {
          blatt: string
          formel?: boolean
          partner_id: string
          spalte: number
          wert: string
          zeile: number
        }
        Update: {
          blatt?: string
          formel?: boolean
          partner_id?: string
          spalte?: number
          wert?: string
          zeile?: number
        }
        Relationships: [
          {
            foreignKeyName: "planung_zelle_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
        ]
      }
      punkte: {
        Row: {
          bezeichnung: string
          nur_app: boolean
          nur_typen: string[]
          punkte: number | null
          reihenfolge: number
          schluessel: string
        }
        Insert: {
          bezeichnung: string
          nur_app?: boolean
          nur_typen?: string[]
          punkte?: number | null
          reihenfolge?: number
          schluessel: string
        }
        Update: {
          bezeichnung?: string
          nur_app?: boolean
          nur_typen?: string[]
          punkte?: number | null
          reihenfolge?: number
          schluessel?: string
        }
        Relationships: []
      }
      rtgs_blatt: {
        Row: {
          art: string
          blatt: string
          datei_id: string
          partner_id: string | null
          reihenfolge: number
          spalten: number
          verbunden: Json
          zeilen: number
        }
        Insert: {
          art: string
          blatt: string
          datei_id: string
          partner_id?: string | null
          reihenfolge?: number
          spalten?: number
          verbunden?: Json
          zeilen?: number
        }
        Update: {
          art?: string
          blatt?: string
          datei_id?: string
          partner_id?: string | null
          reihenfolge?: number
          spalten?: number
          verbunden?: Json
          zeilen?: number
        }
        Relationships: [
          {
            foreignKeyName: "rtgs_blatt_datei_id_fkey"
            columns: ["datei_id"]
            isOneToOne: false
            referencedRelation: "rtgs_datei"
            referencedColumns: ["datei_id"]
          },
          {
            foreignKeyName: "rtgs_blatt_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
        ]
      }
      rtgs_datei: {
        Row: {
          datei_id: string
          fehler: string | null
          geaendert_am: string | null
          gelesen_am: string
          monat: string | null
          name: string
          stand: string
        }
        Insert: {
          datei_id: string
          fehler?: string | null
          geaendert_am?: string | null
          gelesen_am?: string
          monat?: string | null
          name: string
          stand: string
        }
        Update: {
          datei_id?: string
          fehler?: string | null
          geaendert_am?: string | null
          gelesen_am?: string
          monat?: string | null
          name?: string
          stand?: string
        }
        Relationships: []
      }
      rtgs_korrektur: {
        Row: {
          am: string
          art: string
          blatt: string
          datei_id: string
          feld: string
          id: number
          kennzahl: string
          name: string
          notiz: string
          partner_id: string | null
          spalte: number
          tabelle_war: string
          von: string | null
          wert: string | null
          zeile: number
        }
        Insert: {
          am?: string
          art?: string
          blatt: string
          datei_id: string
          feld?: string
          id?: never
          kennzahl?: string
          name: string
          notiz?: string
          partner_id?: string | null
          spalte: number
          tabelle_war?: string
          von?: string | null
          wert?: string | null
          zeile: number
        }
        Update: {
          am?: string
          art?: string
          blatt?: string
          datei_id?: string
          feld?: string
          id?: never
          kennzahl?: string
          name?: string
          notiz?: string
          partner_id?: string | null
          spalte?: number
          tabelle_war?: string
          von?: string | null
          wert?: string | null
          zeile?: number
        }
        Relationships: [
          {
            foreignKeyName: "rtgs_korrektur_datei_id_fkey"
            columns: ["datei_id"]
            isOneToOne: false
            referencedRelation: "rtgs_datei"
            referencedColumns: ["datei_id"]
          },
          {
            foreignKeyName: "rtgs_korrektur_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rtgs_korrektur_von_fkey"
            columns: ["von"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
        ]
      }
      rtgs_uebernahme: {
        Row: {
          am: string
          datum: string
          feld: string
          partner_id: string
        }
        Insert: {
          am?: string
          datum: string
          feld: string
          partner_id: string
        }
        Update: {
          am?: string
          datum?: string
          feld?: string
          partner_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "rtgs_uebernahme_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
        ]
      }
      rtgs_wert: {
        Row: {
          blatt: string
          datei_id: string
          gruppe: string
          id: number
          monat: string
          name_roh: string
          partner_id: string
          spalte: string
          stand: string
          wert: string
          zahl: number | null
        }
        Insert: {
          blatt: string
          datei_id: string
          gruppe: string
          id?: never
          monat: string
          name_roh: string
          partner_id: string
          spalte: string
          stand: string
          wert: string
          zahl?: number | null
        }
        Update: {
          blatt?: string
          datei_id?: string
          gruppe?: string
          id?: never
          monat?: string
          name_roh?: string
          partner_id?: string
          spalte?: string
          stand?: string
          wert?: string
          zahl?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "rtgs_wert_datei_id_fkey"
            columns: ["datei_id"]
            isOneToOne: false
            referencedRelation: "rtgs_datei"
            referencedColumns: ["datei_id"]
          },
          {
            foreignKeyName: "rtgs_wert_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
        ]
      }
      rtgs_zelle: {
        Row: {
          blatt: string
          datei_id: string
          partner_id: string | null
          sichtbar: string
          spalte: number
          wert: string
          zeile: number
        }
        Insert: {
          blatt: string
          datei_id: string
          partner_id?: string | null
          sichtbar: string
          spalte: number
          wert: string
          zeile: number
        }
        Update: {
          blatt?: string
          datei_id?: string
          partner_id?: string | null
          sichtbar?: string
          spalte?: number
          wert?: string
          zeile?: number
        }
        Relationships: [
          {
            foreignKeyName: "rtgs_zelle_datei_id_blatt_fkey"
            columns: ["datei_id", "blatt"]
            isOneToOne: false
            referencedRelation: "rtgs_blatt"
            referencedColumns: ["datei_id", "blatt"]
          },
          {
            foreignKeyName: "rtgs_zelle_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
        ]
      }
      tagesaufgaben: {
        Row: {
          aktiv: boolean
          aufgabe: string
          hinweis: string
          pflicht: boolean
          reihenfolge: number
          schluessel: string
        }
        Insert: {
          aktiv?: boolean
          aufgabe: string
          hinweis?: string
          pflicht?: boolean
          reihenfolge?: number
          schluessel: string
        }
        Update: {
          aktiv?: boolean
          aufgabe?: string
          hinweis?: string
          pflicht?: boolean
          reihenfolge?: number
          schluessel?: string
        }
        Relationships: []
      }
      tagesplan: {
        Row: {
          datum: string
          erledigt: string[]
          gespeichert_am: string
          minimum: boolean
          notiz: string | null
          partner_id: string
          quelle: string
        }
        Insert: {
          datum: string
          erledigt?: string[]
          gespeichert_am?: string
          minimum?: boolean
          notiz?: string | null
          partner_id: string
          quelle?: string
        }
        Update: {
          datum?: string
          erledigt?: string[]
          gespeichert_am?: string
          minimum?: boolean
          notiz?: string | null
          partner_id?: string
          quelle?: string
        }
        Relationships: [
          {
            foreignKeyName: "tagesplan_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
        ]
      }
      tagesziele: {
        Row: {
          kennzahl: string
          schluessel: string
          ziel: number
        }
        Insert: {
          kennzahl: string
          schluessel: string
          ziel?: number
        }
        Update: {
          kennzahl?: string
          schluessel?: string
          ziel?: number
        }
        Relationships: []
      }
      telegram_chat: {
        Row: {
          bot: string
          chat_id: string
          partner_id: string | null
          verbunden_am: string
          ziel: string
        }
        Insert: {
          bot: string
          chat_id: string
          partner_id?: string | null
          verbunden_am?: string
          ziel: string
        }
        Update: {
          bot?: string
          chat_id?: string
          partner_id?: string | null
          verbunden_am?: string
          ziel?: string
        }
        Relationships: [
          {
            foreignKeyName: "telegram_chat_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
        ]
      }
      umsatz_kennzahl: {
        Row: {
          art: string
          bereich: string
          monat: string
          werte: Json
        }
        Insert: {
          art: string
          bereich: string
          monat?: string
          werte: Json
        }
        Update: {
          art?: string
          bereich?: string
          monat?: string
          werte?: Json
        }
        Relationships: []
      }
      wert_korrektur: {
        Row: {
          am: string
          dekade: number
          delta: number
          exportiert: number
          feld: string
          monat: string
          notiz: string
          partner_id: string
          von: string | null
        }
        Insert: {
          am?: string
          dekade: number
          delta: number
          exportiert?: number
          feld: string
          monat: string
          notiz?: string
          partner_id: string
          von?: string | null
        }
        Update: {
          am?: string
          dekade?: number
          delta?: number
          exportiert?: number
          feld?: string
          monat?: string
          notiz?: string
          partner_id?: string
          von?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wert_korrektur_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wert_korrektur_von_fkey"
            columns: ["von"]
            isOneToOne: false
            referencedRelation: "partner"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      bereich_von: { Args: { p: string }; Returns: string }
      boost: {
        Args: { p_datum: string }
        Returns: {
          art: string
          faktor: number
          name: string
        }[]
      }
      bot_takt: { Args: never; Returns: undefined }
      darf_rtgs_korrigieren: { Args: { ziel: string }; Returns: boolean }
      darf_sehen: { Args: { ziel: string }; Returns: boolean }
      downline: {
        Args: { p: string }
        Returns: {
          ebene: number
          partner_id: string
        }[]
      }
      eigene_aufgabe_anlegen: {
        Args: { p_datum: string; p_text: string }
        Returns: number
      }
      eigene_aufgabe_loeschen: { Args: { p_id: number }; Returns: undefined }
      eigene_aufgabe_setzen: {
        Args: { p_erledigt: boolean; p_id: number }
        Returns: undefined
      }
      eigene_aufgaben_mitnehmen: { Args: never; Returns: number }
      einarbeitung_setzen: {
        Args: { p_an: boolean; p_schluessel: string }
        Returns: undefined
      }
      eintrag_punkte: {
        Args: { p_datum: string; p_werte: Json }
        Returns: number
      }
      eintrag_speichern: {
        Args: {
          p_datum: string
          p_kanal?: string
          p_notiz?: string
          p_werte: Json
        }
        Returns: Json
      }
      export_ausloesen: { Args: never; Returns: undefined }
      fk_notiz_erledigt: {
        Args: { p_erledigt: boolean; p_id: number }
        Returns: undefined
      }
      fk_notiz_speichern: {
        Args: {
          p_datum: string
          p_partner: string
          p_text: string
          p_vereinbarung: string
          p_wiedervorlage: string
        }
        Returns: number
      }
      heute: { Args: never; Returns: string }
      ich_aktiv_: { Args: never; Returns: string }
      import_ausloesen: { Args: never; Returns: undefined }
      ist_admin: { Args: never; Returns: boolean }
      ist_fk_von: { Args: { p: string }; Returns: boolean }
      kontakt_anlegen: {
        Args: {
          p_kontakt?: string
          p_name: string
          p_notiz?: string
          p_quelle?: string
          p_typ?: string
        }
        Returns: Json
      }
      kontakt_bearbeiten: {
        Args: {
          p_id: number
          p_naechster: string
          p_notiz: string
          p_status: string
          p_wiedervorlage: string
        }
        Returns: undefined
      }
      leitet_bereich: { Args: { p: string }; Returns: boolean }
      mein_bereich: { Args: never; Returns: string }
      mein_bereich_partner: { Args: never; Returns: string[] }
      mein_partner_id: { Args: never; Returns: string }
      mein_tag: {
        Args: { p_datum: string; p_partner: string }
        Returns: {
          erledigt: string[]
          minimum: boolean
          notiz: string
          pflicht_erledigt: number
          pflicht_gesamt: number
          quest_xp: number
          serie: number
          woche: number
        }[]
      }
      mein_telegram: {
        Args: never
        Returns: {
          bot: string
          code: string
          verbunden: boolean
        }[]
      }
      plan_anfrage_entscheiden: {
        Args: { p_annehmen: boolean; p_antwort?: string; p_id: number }
        Returns: undefined
      }
      plan_anfrage_stellen: {
        Args: {
          p_grund: string
          p_monat: string
          p_partner: string
          p_texte: Json
          p_ziele: Json
        }
        Returns: number
      }
      plan_speichern: {
        Args: {
          p_monat: string
          p_partner: string
          p_texte: Json
          p_ziele: Json
        }
        Returns: undefined
      }
      pruefe_datum_: { Args: { p_datum: string }; Returns: undefined }
      rtgs_korrigieren: {
        Args: {
          p_art?: string
          p_blatt: string
          p_datei: string
          p_feld?: string
          p_kennzahl?: string
          p_notiz?: string
          p_spalte: number
          p_wert: string
          p_zeile: number
        }
        Returns: Json
      }
      rtgs_uebernehmen: {
        Args: { p_an: boolean; p_datum: string; p_felder: string[] }
        Returns: number
      }
      sb_restbereich: {
        Args: { p: string }
        Returns: {
          partner_id: string
        }[]
      }
      serie_minimum: { Args: { p_partner: string }; Returns: number }
      tag_speichern: {
        Args: { p_datum: string; p_erledigt: string[]; p_notiz?: string }
        Returns: undefined
      }
      tag_status: {
        Args: { p_datum: string; p_partner: string }
        Returns: {
          erledigt: string[]
          minimum: boolean
          notiz: string
          pflicht_erledigt: number
          pflicht_gesamt: number
          quest_xp: number
        }[]
      }
      team_liste: {
        Args: never
        Returns: {
          aktiv: boolean
          fk_id: string
          id: string
          name: string
          position: string
          typ: string
          wochenziel: number
        }[]
      }
      team_tag: {
        Args: { p_datum: string }
        Returns: {
          fk_name: string
          minimum: boolean
          name: string
          partner_id: string
          pflicht_erledigt: number
          pflicht_gesamt: number
          serie: number
        }[]
      }
      wert_korrigieren: {
        Args: {
          p_dekade: number
          p_feld: string
          p_monat: string
          p_notiz?: string
          p_partner: string
          p_plus: number
        }
        Returns: number
      }
      woche_minimum: { Args: { p_partner: string }; Returns: number }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
