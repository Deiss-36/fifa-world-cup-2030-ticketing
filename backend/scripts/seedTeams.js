const db = require('../config/database');

async function seedTeams() {
  try {
    console.log('Seeding teams data...');

    const teams = [
      {
        team_name: 'Morocco',
        team_code: 'MAR',
        country: 'Morocco',
        flag_url: 'https://flagcdn.com/w320/ma.png',
        logo_url: 'https://api.dicebear.com/7.x/initials/svg?seed=Morocco&backgroundColor=c1121f&textColor=ffffff&scale=90'
      },
      {
        team_name: 'Spain',
        team_code: 'ESP',
        country: 'Spain',
        flag_url: 'https://flagcdn.com/w320/es.png',
        logo_url: 'https://api.dicebear.com/7.x/initials/svg?seed=Spain&backgroundColor=ffc400&textColor=c60b1e&scale=90'
      },
      {
        team_name: 'Portugal',
        team_code: 'POR',
        country: 'Portugal',
        flag_url: 'https://flagcdn.com/w320/pt.png',
        logo_url: 'https://api.dicebear.com/7.x/initials/svg?seed=Portugal&backgroundColor=003399&textColor=ffffff&scale=90'
      },
      {
        team_name: 'Argentina',
        team_code: 'ARG',
        country: 'Argentina',
        flag_url: 'https://flagcdn.com/w320/ar.png',
        logo_url: 'https://api.dicebear.com/7.x/initials/svg?seed=Argentina&backgroundColor=4b9bff&textColor=ffffff&scale=90'
      },
      {
        team_name: 'Brazil',
        team_code: 'BRA',
        country: 'Brazil',
        flag_url: 'https://flagcdn.com/w320/br.png',
        logo_url: 'https://api.dicebear.com/7.x/initials/svg?seed=Brazil&backgroundColor=009c3b&textColor=ffcc00&scale=90'
      },
      {
        team_name: 'France',
        team_code: 'FRA',
        country: 'France',
        flag_url: 'https://flagcdn.com/w320/fr.png',
        logo_url: 'https://api.dicebear.com/7.x/initials/svg?seed=France&backgroundColor=002395&textColor=ffffff&scale=90'
      },
      {
        team_name: 'Germany',
        team_code: 'GER',
        country: 'Germany',
        flag_url: 'https://flagcdn.com/w320/de.png',
        logo_url: 'https://api.dicebear.com/7.x/initials/svg?seed=Germany&backgroundColor=000000&textColor=d4af37&scale=90'
      },
      {
        team_name: 'England',
        team_code: 'ENG',
        country: 'England',
        flag_url: 'https://flagcdn.com/w320/gb-eng.png',
        logo_url: 'https://api.dicebear.com/7.x/initials/svg?seed=England&backgroundColor=ffffff&textColor=c8102e&scale=90'
      },
      {
        team_name: 'Uruguay',
        team_code: 'URU',
        country: 'Uruguay',
        flag_url: 'https://flagcdn.com/w320/uy.png',
        logo_url: 'https://api.dicebear.com/7.x/initials/svg?seed=Uruguay&backgroundColor=4b9bff&textColor=ffffff&scale=90'
      },
      {
        team_name: 'Paraguay',
        team_code: 'PAR',
        country: 'Paraguay',
        flag_url: 'https://flagcdn.com/w320/py.png',
        logo_url: 'https://api.dicebear.com/7.x/initials/svg?seed=Paraguay&backgroundColor=ce1126&textColor=ffffff&scale=90'
      },
      {
        team_name: 'Italy',
        team_code: 'ITA',
        country: 'Italy',
        flag_url: 'https://flagcdn.com/w320/it.png',
        logo_url: 'https://api.dicebear.com/7.x/initials/svg?seed=Italy&backgroundColor=009246&textColor=ffffff&scale=90'
      },
      {
        team_name: 'Netherlands',
        team_code: 'NED',
        country: 'Netherlands',
        flag_url: 'https://flagcdn.com/w320/nl.png',
        logo_url: 'https://api.dicebear.com/7.x/initials/svg?seed=Netherlands&backgroundColor=aa151b&textColor=ffffff&scale=90'
      },
      {
        team_name: 'Belgium',
        team_code: 'BEL',
        country: 'Belgium',
        flag_url: 'https://flagcdn.com/w320/be.png',
        logo_url: 'https://api.dicebear.com/7.x/initials/svg?seed=Belgium&backgroundColor=000000&textColor=ffc400&scale=90'
      },
      {
        team_name: 'Mexico',
        team_code: 'MEX',
        country: 'Mexico',
        flag_url: 'https://flagcdn.com/w320/mx.png',
        logo_url: 'https://api.dicebear.com/7.x/initials/svg?seed=Mexico&backgroundColor=006341&textColor=ffffff&scale=90'
      },
      {
        team_name: 'Canada',
        team_code: 'CAN',
        country: 'Canada',
        flag_url: 'https://flagcdn.com/w320/ca.png',
        logo_url: 'https://api.dicebear.com/7.x/initials/svg?seed=Canada&backgroundColor=ff0000&textColor=ffffff&scale=90'
      },
      {
        team_name: 'United States',
        team_code: 'USA',
        country: 'United States',
        flag_url: 'https://flagcdn.com/w320/us.png',
        logo_url: 'https://api.dicebear.com/7.x/initials/svg?seed=USA&backgroundColor=3c3b6b&textColor=ffffff&scale=90'
      },
      {
        team_name: 'Japan',
        team_code: 'JPN',
        country: 'Japan',
        flag_url: 'https://flagcdn.com/w320/jp.png',
        logo_url: 'https://api.dicebear.com/7.x/initials/svg?seed=Japan&backgroundColor=ffffff&textColor=bc002d&scale=90'
      },
      {
        team_name: 'South Korea',
        team_code: 'KOR',
        country: 'South Korea',
        flag_url: 'https://flagcdn.com/w320/kr.png',
        logo_url: 'https://api.dicebear.com/7.x/initials/svg?seed=SouthKorea&backgroundColor=c60c30&textColor=ffffff&scale=90'
      },
      {
        team_name: 'Australia',
        team_code: 'AUS',
        country: 'Australia',
        flag_url: 'https://flagcdn.com/w320/au.png',
        logo_url: 'https://api.dicebear.com/7.x/initials/svg?seed=Australia&backgroundColor=002b7f&textColor=ffcd00&scale=90'
      },
      {
        team_name: 'Saudi Arabia',
        team_code: 'KSA',
        country: 'Saudi Arabia',
        flag_url: 'https://flagcdn.com/w320/sa.png',
        logo_url: 'https://api.dicebear.com/7.x/initials/svg?seed=SaudiArabia&backgroundColor=165d31&textColor=ffffff&scale=90'
      }
    ];

    for (const team of teams) {
      await db.execute(
        'INSERT INTO teams (team_name, team_code, country, flag_url, logo_url) VALUES (?, ?, ?, ?, ?)',
        [team.team_name, team.team_code, team.country, team.flag_url, team.logo_url]
      );
      console.log(`✓ Created team: ${team.team_name}`);
    }

    console.log('Teams seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding teams:', error);
    process.exit(1);
  }
}

seedTeams();
