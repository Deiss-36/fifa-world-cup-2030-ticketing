import React, { useState } from 'react';
import TeamSelection from '../components/TeamSelection';
import '../styles/TeamsPage.css';

const TeamsPage = () => {
  const [selectedTeam, setSelectedTeam] = useState(null);

  const handleTeamSelect = (team) => {
    setSelectedTeam(team);
  };

  return (
    <div className="teams-page">
      <div className="teams-page__decor">
        <div className="teams-page__decor-circle teams-page__decor-circle--top" />
        <div className="teams-page__decor-circle teams-page__decor-circle--bottom" />
      </div>

      <div className="teams-page__content">
        <TeamSelection onTeamSelect={handleTeamSelect} selectedTeam={selectedTeam} />
      </div>
    </div>
  );
};

export default TeamsPage;
