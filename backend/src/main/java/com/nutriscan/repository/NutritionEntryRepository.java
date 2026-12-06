package com.nutriscan.repository;

import com.nutriscan.entity.NutritionEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface NutritionEntryRepository extends JpaRepository<NutritionEntry, Long> {

    @Query("SELECT n FROM NutritionEntry n WHERE LOWER(n.name) LIKE LOWER(CONCAT('%', :q, '%')) " +
           "OR LOWER(COALESCE(n.aliases, '')) LIKE LOWER(CONCAT('%', :q, '%'))")
    List<NutritionEntry> searchByQuery(@Param("q") String query);
}
