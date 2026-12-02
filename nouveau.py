import csv
with open("produit.csv","w",newligne="",encoding="utf-8") as f:
    csv.writer()
    write=csv.wirter(f)
    csv.writerow(["nom","prix","quantite"])
    csv.writerow("clavier",45.0,12)
    csv.writerow("souris",25.5,30)
    csv.writerow("ecran",320.0,7)
    csv.writerow("casque",80.0,15)
with open ("produit.csv","r",newline="",encoding="utf-8") as f :
    s=0
    for ligne in csv.DictReader(f):
        print(ligne["nom"],":",ligne["prix"],"DT--",ligne["quantite"],"en stock")