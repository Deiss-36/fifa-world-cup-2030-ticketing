const db = require('../config/database');

async function seedData() {
  try {
    console.log('Seeding data...');

    // Insert stadiums
    const stadiums = [
      {
        name: 'Grand Stade Hassan II',
        city: 'Casablanca / Benslimane',
        country: 'Morocco',
        capacity: 115000,
        map_data: JSON.stringify({ sections: ['VIP West', 'VIP East', 'North Stand', 'South Stand', 'East Stand', 'West Stand'] })
      },
      {
        name: 'Grand Stade de Tanger',
        city: 'Tangier',
        country: 'Morocco',
        capacity: 75500,
        map_data: JSON.stringify({ sections: ['VIP West', 'VIP East', 'North Stand', 'South Stand', 'East Stand', 'West Stand'] })
      },
      {
        name: 'Stade Prince Moulay Abdellah',
        city: 'Rabat',
        country: 'Morocco',
        capacity: 69500,
        map_data: JSON.stringify({ sections: ['VIP West', 'VIP East', 'North Stand', 'South Stand', 'East Stand', 'West Stand'] })
      },
      {
        name: 'Stade de Fès',
        city: 'Fez',
        country: 'Morocco',
        capacity: 55800,
        map_data: JSON.stringify({ sections: ['VIP West', 'VIP East', 'North Stand', 'South Stand', 'East Stand', 'West Stand'] })
      },
      {
        name: 'Grand Stade d\'Agadir',
        city: 'Agadir',
        country: 'Morocco',
        capacity: 46000,
        map_data: JSON.stringify({ sections: ['VIP West', 'VIP East', 'North Stand', 'South Stand', 'East Stand', 'West Stand'] })
      },
      {
        name: 'Grand Stade de Marrakech',
        city: 'Marrakech',
        country: 'Morocco',
        capacity: 45860,
        map_data: JSON.stringify({ sections: ['VIP West', 'VIP East', 'North Stand', 'South Stand', 'East Stand', 'West Stand'] })
      },
      {
        name: 'Camp Nou',
        city: 'Barcelona',
        country: 'Spain',
        capacity: 99354,
        map_data: JSON.stringify({ sections: ['VIP West', 'VIP East', 'North Stand', 'South Stand', 'East Stand', 'West Stand'] })
      },
      {
        name: 'Santiago Bernabéu',
        city: 'Madrid',
        country: 'Spain',
        capacity: 85000,
        map_data: JSON.stringify({ sections: ['VIP West', 'VIP East', 'North Stand', 'South Stand', 'East Stand', 'West Stand'] })
      },
      {
        name: 'Metropolitano',
        city: 'Madrid',
        country: 'Spain',
        capacity: 70460,
        map_data: JSON.stringify({ sections: ['VIP West', 'VIP East', 'North Stand', 'South Stand', 'East Stand', 'West Stand'] })
      },
      {
        name: 'San Mamés',
        city: 'Bilbao',
        country: 'Spain',
        capacity: 53289,
        map_data: JSON.stringify({ sections: ['VIP West', 'VIP East', 'North Stand', 'South Stand', 'East Stand', 'West Stand'] })
      },
      {
        name: 'La Cartuja',
        city: 'Seville',
        country: 'Spain',
        capacity: 70000,
        map_data: JSON.stringify({ sections: ['VIP West', 'VIP East', 'North Stand', 'South Stand', 'East Stand', 'West Stand'] })
      },
      {
        name: 'RCDE Stadium',
        city: 'Barcelona',
        country: 'Spain',
        capacity: 40000,
        map_data: JSON.stringify({ sections: ['VIP West', 'VIP East', 'North Stand', 'South Stand', 'East Stand', 'West Stand'] })
      },
      {
        name: 'Estádio da Luz',
        city: 'Lisbon',
        country: 'Portugal',
        capacity: 64642,
        map_data: JSON.stringify({ sections: ['VIP West', 'VIP East', 'North Stand', 'South Stand', 'East Stand', 'West Stand'] })
      },
      {
        name: 'Estádio José Alvalade',
        city: 'Lisbon',
        country: 'Portugal',
        capacity: 50095,
        map_data: JSON.stringify({ sections: ['VIP West', 'VIP East', 'North Stand', 'South Stand', 'East Stand', 'West Stand'] })
      },
      {
        name: 'Estádio do Dragão',
        city: 'Porto',
        country: 'Portugal',
        capacity: 50033,
        map_data: JSON.stringify({ sections: ['VIP West', 'VIP East', 'North Stand', 'South Stand', 'East Stand', 'West Stand'] })
      }
    ];

    const stadiumIds = [];
    for (const stadium of stadiums) {
      const [result] = await db.execute(
        'INSERT INTO stadiums (name, city, country, capacity, map_data) VALUES (?, ?, ?, ?, ?)',
        [stadium.name, stadium.city, stadium.country, stadium.capacity, stadium.map_data]
      );
      stadiumIds.push(result.insertId);
      console.log(`✓ Created stadium: ${stadium.name}`);
    }

    // Insert stadium sections for each stadium
    for (const stadiumId of stadiumIds) {
      const sections = ['North Stand', 'South Stand', 'East Stand', 'West Stand', 'VIP Section', 'Hospitality'];
      for (const sectionName of sections) {
        await db.execute(
          'INSERT INTO stadium_sections (stadium_id, name, description) VALUES (?, ?, ?)',
          [stadiumId, sectionName, `${sectionName} section`]
        );
      }
    }
    console.log('✓ Created stadium sections');

    // Get seat categories
    const [categories] = await db.execute('SELECT * FROM seat_categories');

    // Get stadium sections
    const [sections] = await db.execute('SELECT * FROM stadium_sections');

    // Generate seats for each stadium using batch inserts (faster!)
    for (const stadiumId of stadiumIds) {
      const stadiumSections = sections.filter(s => s.stadium_id === stadiumId);
      let seatCount = 0;
      
      for (const section of stadiumSections) {
        const isVIP = section.name.includes('VIP');
        
        const blocks = isVIP ? 2 : 3;
        const rowsPerBlock = isVIP ? 8 : 12;
        const seatsPerRow = isVIP ? 12 : 18;
        const categoryId = isVIP ? 4 : 1;
        
        let batchValues = [];
        let batchParams = [];
        
        for (let block = 1; block <= blocks; block++) {
          for (let row = 1; row <= rowsPerBlock; row++) {
            for (let seat = 1; seat <= seatsPerRow; seat++) {
              const accessible = isVIP ? 0 : (row === 1 && seat <= 2 ? 1 : 0);
              batchValues.push('(?, ?, ?, ?, ?, ?, ?, ?)');
              batchParams.push(
                stadiumId, 
                section.id, 
                `Block ${String.fromCharCode(64 + block)}`, 
                row, 
                seat, 
                categoryId, 
                accessible, 
                'available'
              );
              seatCount++;
            }
          }
        }
        
        // Execute batch insert (much faster than individual inserts)
        if (batchValues.length > 0) {
          const query = `INSERT INTO seats (stadium_id, section_id, block_name, row_number, seat_number, category_id, is_accessible, status) 
                         VALUES ${batchValues.join(', ')}`;
          await db.execute(query, batchParams);
        }
      }
      console.log(`✓ Generated ${seatCount} seats for stadium ID: ${stadiumId}`);
    }

    // Insert matches
    const matches = [
      { team_a: 'Spain', team_b: 'Portugal', stadium_id: stadiumIds[6], match_date: '2030-06-11', match_time: '18:00', stage: 'group_stage' },
      { team_a: 'Morocco', team_b: 'Argentina', stadium_id: stadiumIds[0], match_date: '2030-06-12', match_time: '15:00', stage: 'group_stage' },
      { team_a: 'Uruguay', team_b: 'Paraguay', stadium_id: stadiumIds[2], match_date: '2030-06-13', match_time: '21:00', stage: 'group_stage' },
      { team_a: 'Spain', team_b: 'France', stadium_id: stadiumIds[7], match_date: '2030-06-14', match_time: '18:00', stage: 'group_stage' },
      { team_a: 'Portugal', team_b: 'Germany', stadium_id: stadiumIds[12], match_date: '2030-06-18', match_time: '21:00', stage: 'group_stage' },
      { team_a: 'Morocco', team_b: 'Brazil', stadium_id: stadiumIds[5], match_date: '2030-06-19', match_time: '18:00', stage: 'group_stage' },
      { team_a: 'Argentina', team_b: 'Spain', stadium_id: stadiumIds[1], match_date: '2030-06-21', match_time: '15:00', stage: 'group_stage' },
      { team_a: 'Portugal', team_b: 'England', stadium_id: stadiumIds[14], match_date: '2030-06-22', match_time: '21:00', stage: 'group_stage' },
      { team_a: 'Winner Group A', team_b: 'Runner-up Group B', stadium_id: stadiumIds[0], match_date: '2030-07-02', match_time: '18:00', stage: 'round_of_16' },
      { team_a: 'Winner Group C', team_b: 'Runner-up Group D', stadium_id: stadiumIds[6], match_date: '2030-07-03', match_time: '21:00', stage: 'round_of_16' },
      { team_a: 'Winner Group E', team_b: 'Runner-up Group F', stadium_id: stadiumIds[12], match_date: '2030-07-04', match_time: '18:00', stage: 'round_of_16' },
      { team_a: 'Winner Group G', team_b: 'Runner-up Group H', stadium_id: stadiumIds[4], match_date: '2030-07-05', match_time: '21:00', stage: 'round_of_16' },
      { team_a: 'QF1 Winner', team_b: 'QF2 Winner', stadium_id: stadiumIds[0], match_date: '2030-07-10', match_time: '21:00', stage: 'quarter_finals' },
      { team_a: 'QF3 Winner', team_b: 'QF4 Winner', stadium_id: stadiumIds[6], match_date: '2030-07-11', match_time: '21:00', stage: 'quarter_finals' },
      { team_a: 'QF Winner 1', team_b: 'QF Winner 2', stadium_id: stadiumIds[12], match_date: '2030-07-16', match_time: '21:00', stage: 'semi_finals' },
      { team_a: 'Finalist 1', team_b: 'Finalist 2', stadium_id: stadiumIds[0], match_date: '2030-07-21', match_time: '21:00', stage: 'final' }
    ];

    for (const match of matches) {
      const [result] = await db.execute(
        'INSERT INTO matches (team_a, team_b, stadium_id, match_date, match_time, stage) VALUES (?, ?, ?, ?, ?, ?)',
        [match.team_a, match.team_b, match.stadium_id, match.match_date, match.match_time, match.stage]
      );
      const matchId = result.insertId;

      // Set pricing based on stage
      const stageMultipliers = {
        group_stage: 1.0,
        round_of_16: 1.5,
        quarter_finals: 2.0,
        semi_finals: 3.0,
        final: 5.0
      };

      const basePrices = {
        1: 150,
        2: 100,
        3: 50,
        4: 500
      };

      const multiplier = stageMultipliers[match.stage];

      for (const [categoryId, basePrice] of Object.entries(basePrices)) {
        const price = basePrice * multiplier;
        await db.execute(
          'INSERT INTO match_pricing (match_id, category_id, price) VALUES (?, ?, ?)',
          [matchId, categoryId, price]
        );
      }
      console.log(`✓ Created match: ${match.team_a} vs ${match.team_b}`);
    }

    console.log('\n✓ Data seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
}

seedData();
