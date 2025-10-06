import React, { createContext, useContext, useState } from "react";
import { matchService } from "../services/matchService";

const MatchContext = createContext();

export const useMatch = () => {
  const context = useContext(MatchContext);
  if (!context) {
    throw new Error("useMatch must be used within a MatchProvider");
  }
  return context;
};

export const MatchProvider = ({ children }) => {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchMatches = async () => {
    setLoading(true);
    try {
      const response = await matchService.getMatches();
      setMatches(response.matches || []);
    } catch (error) {
      console.error("Error fetching matches:", error);
      setMatches([]);
    } finally {
      setLoading(false);
    }
  };

  const value = {
    matches,
    fetchMatches,
    loading,
    setMatches
  };

  return <MatchContext.Provider value={value}>{children}</MatchContext.Provider>;
};
